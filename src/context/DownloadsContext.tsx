import React, { createContext, useContext, useState, useCallback, ReactNode, useEffect } from 'react'
import * as FileSystem from 'expo-file-system/legacy'
import { apiRequest } from '../api/client'
import { METHODS } from '../api/config'
import { getItem, setItem, KEYS } from '../utils/storage'
import { Song } from '../utils/constants'

export interface DownloadRecord {
  id: number
  title: string
  artist: string
  artwork: string
  url: string
  filePath: string
  size: number
  downloadedAt: number
}

interface DownloadsContextType {
  downloads: DownloadRecord[]
  downloading: Record<number, number>
  downloadSong: (song: Song) => Promise<void>
  removeDownload: (id: number) => Promise<void>
  isDownloaded: (id: number) => boolean
  getLocalPath: (id: number) => string | null
}

const DownloadsContext = createContext<DownloadsContextType>({} as DownloadsContextType)

const DOWNLOAD_DIR = (FileSystem.documentDirectory || '') + 'downloads'

function fileNameFor(song: Song): string {
  const ext = (song.mp3_url.split('.').pop() || 'mp3').split('?')[0]
  return `${song.id}_${Date.now()}.${ext}`
}

export function DownloadsProvider({ children }: { children: ReactNode }) {
  const [downloads, setDownloads] = useState<DownloadRecord[]>([])
  const [downloading, setDownloading] = useState<Record<number, number>>({})

  const loadDownloads = useCallback(async () => {
    const stored = await getItem<DownloadRecord[]>(KEYS.DOWNLOADS)
    if (stored) setDownloads(stored)
  }, [])

  useEffect(() => { loadDownloads() }, [loadDownloads])

  const downloadSong = useCallback(async (song: Song) => {
    if (!song.mp3_url || downloading[song.id] !== undefined) return
    try {
      await FileSystem.makeDirectoryAsync(DOWNLOAD_DIR, { intermediates: true })
    } catch {}
    const filePath = DOWNLOAD_DIR + '/' + fileNameFor(song)
    setDownloading(prev => ({ ...prev, [song.id]: 0 }))
    try {
      const ret = await FileSystem.createDownloadResumable(
        song.mp3_url,
        filePath,
        {},
        progress => {
          if (progress.totalBytesExpectedToWrite > 0) {
            const pct = Math.round((progress.totalBytesWritten / progress.totalBytesExpectedToWrite) * 100)
            setDownloading(prev => ({ ...prev, [song.id]: pct }))
          }
        }
      ).downloadAsync()
      if (ret && ret.status >= 200 && ret.status < 300) {
        const info = await FileSystem.getInfoAsync(filePath)
        const record: DownloadRecord = {
          id: song.id,
          title: song.mp3_title,
          artist: song.mp3_artist,
          artwork: song.mp3_thumbnail_b || song.mp3_thumbnail_s,
          url: song.mp3_url,
          filePath,
          size: info.exists ? info.size || 0 : 0,
          downloadedAt: Date.now(),
        }
        setDownloads(prev => {
          const next = [record, ...prev.filter(d => d.id !== song.id)]
          setItem(KEYS.DOWNLOADS, next)
          return next
        })
        apiRequest(METHODS.DOWNLOAD_COUNT, { song_id: song.id.toString() })
      } else {
        await FileSystem.deleteAsync(filePath, { idempotent: true }).catch(() => {})
      }
    } catch (err) {
      console.warn('Download failed', err)
      await FileSystem.deleteAsync(filePath, { idempotent: true }).catch(() => {})
    } finally {
      setDownloading(prev => {
        const next = { ...prev }
        delete next[song.id]
        return next
      })
    }
  }, [downloading])

  const removeDownload = useCallback(async (id: number) => {
    const rec = downloads.find(d => d.id === id)
    if (rec) await FileSystem.deleteAsync(rec.filePath, { idempotent: true }).catch(() => {})
    setDownloads(prev => {
      const next = prev.filter(d => d.id !== id)
      setItem(KEYS.DOWNLOADS, next)
      return next
    })
  }, [downloads])

  const isDownloaded = useCallback((id: number) => downloads.some(d => d.id === id), [downloads])

  const getLocalPath = useCallback((id: number) => {
    const rec = downloads.find(d => d.id === id)
    return rec ? rec.filePath : null
  }, [downloads])

  return (
    <DownloadsContext.Provider value={{ downloads, downloading, downloadSong, removeDownload, isDownloaded, getLocalPath }}>
      {children}
    </DownloadsContext.Provider>
  )
}

export function useDownloads() {
  return useContext(DownloadsContext)
}