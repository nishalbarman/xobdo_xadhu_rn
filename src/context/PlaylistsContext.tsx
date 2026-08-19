import React, { createContext, useContext, useState, useCallback, ReactNode, useEffect } from 'react'
import { getItem, setItem, KEYS } from '../utils/storage'
import { Song } from '../utils/constants'

export interface LocalPlaylist {
  id: string
  name: string
  songs: Song[]
  createdAt: number
}

interface PlaylistsContextType {
  playlists: LocalPlaylist[]
  createPlaylist: (name: string) => Promise<void>
  addSong: (playlistId: string, song: Song) => Promise<boolean>
  removeSong: (playlistId: string, songId: number) => Promise<void>
  deletePlaylist: (playlistId: string) => Promise<void>
  getPlaylist: (playlistId: string) => LocalPlaylist | undefined
  renamePlaylist: (playlistId: string, name: string) => Promise<void>
}

const PlaylistsContext = createContext<PlaylistsContextType>({} as PlaylistsContextType)

export function PlaylistsProvider({ children }: { children: ReactNode }) {
  const [playlists, setPlaylists] = useState<LocalPlaylist[]>([])

  const persist = useCallback((next: LocalPlaylist[]) => {
    setPlaylists(next)
    setItem(KEYS.PLAYLISTS, next)
  }, [])

  useEffect(() => {
    getItem<LocalPlaylist[]>(KEYS.PLAYLISTS).then(stored => {
      if (stored) setPlaylists(stored)
    })
  }, [])

  const createPlaylist = useCallback(async (name: string) => {
    const p: LocalPlaylist = {
      id: Date.now().toString(),
      name: name.trim(),
      songs: [],
      createdAt: Date.now(),
    }
    persist([p, ...playlists])
  }, [persist, playlists])

  const addSong = useCallback(async (playlistId: string, song: Song): Promise<boolean> => {
    const p = playlists.find(x => x.id === playlistId)
    if (!p) return false
    if (p.songs.some(s => s.id === song.id)) return false
    const next = playlists.map(x =>
      x.id === playlistId ? { ...x, songs: [...x.songs, song] } : x
    )
    persist(next)
    return true
  }, [playlists, persist])

  const removeSong = useCallback(async (playlistId: string, songId: number) => {
    persist(playlists.map(x =>
      x.id === playlistId ? { ...x, songs: x.songs.filter(s => s.id !== songId) } : x
    ))
  }, [playlists, persist])

  const deletePlaylist = useCallback(async (playlistId: string) => {
    persist(playlists.filter(x => x.id !== playlistId))
  }, [playlists, persist])

  const renamePlaylist = useCallback(async (playlistId: string, name: string) => {
    persist(playlists.map(x =>
      x.id === playlistId ? { ...x, name: name.trim() } : x
    ))
  }, [playlists, persist])

  const getPlaylist = useCallback((playlistId: string) => playlists.find(x => x.id === playlistId), [playlists])

  return (
    <PlaylistsContext.Provider value={{ playlists, createPlaylist, addSong, removeSong, deletePlaylist, getPlaylist, renamePlaylist }}>
      {children}
    </PlaylistsContext.Provider>
  )
}

export function usePlaylists() {
  return useContext(PlaylistsContext)
}