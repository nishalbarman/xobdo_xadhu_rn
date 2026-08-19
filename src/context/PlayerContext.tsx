import React, { createContext, useContext, useState, useCallback, ReactNode, useRef, useEffect } from 'react'
import { useAudioPlayer, useAudioPlayerStatus, setAudioModeAsync, requestNotificationPermissionsAsync, AudioMetadata } from 'expo-audio'
import { Song } from '../utils/constants'
import { getItem, setItem, KEYS } from '../utils/storage'
import { RECENT_LIMIT } from '../utils/constants'

interface PlayerContextType {
  currentSong: Song | null
  queue: Song[]
  isPlaying: boolean
  position: number
  duration: number
  playerError: string | null
  playSong: (song: Song, queue?: Song[]) => void
  playQueue: (songs: Song[], startIndex?: number) => void
  togglePlayPause: () => void
  playNext: () => void
  playPrevious: () => void
  seekTo: (seconds: number) => void
  isRepeat: boolean
  isShuffle: boolean
  toggleRepeat: () => void
  toggleShuffle: () => void
  recentIds: number[]
  addToRecent: (song: Song) => Promise<void>
  clearRecents: () => Promise<void>
}

const PlayerContext = createContext<PlayerContextType>({} as PlayerContextType)

function toMetadata(song: Song): AudioMetadata {
  const artwork = [song.mp3_thumbnail_b, song.mp3_thumbnail_s].find(u => u && /^https?:\/\//.test(u))
  const meta: AudioMetadata = {
    title: song.mp3_title || 'Unknown title',
    artist: song.mp3_artist || 'Unknown artist',
    albumTitle: 'Xobdo',
  }
  if (artwork) meta.artworkUrl = artwork
  return meta
}

function updateLockScreenMetadataSafe(player: any, song: Song) {
  try {
    player.updateLockScreenMetadata(toMetadata(song))
  } catch (err) {
    console.warn('updateLockScreenMetadata failed', err)
  }
}

export function PlayerProvider({ children }: { children: ReactNode }) {
  const player = useAudioPlayer(undefined)
  const status = useAudioPlayerStatus(player)
  const [currentSong, setCurrentSong] = useState<Song | null>(null)
  const [queue, setQueue] = useState<Song[]>([])
  const [isPlaying, setIsPlaying] = useState(false)
  const [position, setPosition] = useState(0)
  const [duration, setDuration] = useState(0)
  const [isRepeat, setIsRepeat] = useState(false)
  const [isShuffle, setIsShuffle] = useState(false)
  const [playerError, setPlayerError] = useState<string | null>(null)
  const [recentIds, setRecentIds] = useState<number[]>([])
  const queueRef = useRef<Song[]>([])
  const indexRef = useRef(0)
  const repeatRef = useRef(false)
  const shuffleRef = useRef(false)
  const justFinishedRef = useRef(false)

  useEffect(() => {
    setAudioModeAsync({ playsInSilentMode: true, shouldPlayInBackground: true, interruptionMode: 'doNotMix' })
      .catch(err => console.warn('setAudioMode failed', err))
    requestNotificationPermissionsAsync().catch(err => console.warn('notification permission failed', err))
  }, [])

  useEffect(() => {
    player.setActiveForLockScreen(true, undefined, { showSeekForward: true, showSeekBackward: true })
  }, [player])

  const loadRecentIds = useCallback(async () => {
    const ids = await getItem<number[]>(KEYS.RECENT)
    if (ids) setRecentIds(ids)
  }, [])

  useEffect(() => { loadRecentIds() }, [loadRecentIds])

  const addToRecent = useCallback(async (song: Song) => {
    setRecentIds(prev => {
      const next = [song.id, ...prev.filter(id => id !== song.id)].slice(0, RECENT_LIMIT)
      setItem(KEYS.RECENT, next)
      return next
    })
  }, [])

  const clearRecents = useCallback(async () => {
    setRecentIds([])
    await setItem(KEYS.RECENT, [])
  }, [])

  const startPlayback = useCallback((songs: Song[], startIndex: number) => {
    const url = songs[startIndex].mp3_url
    if (!url) {
      console.warn('Cannot play: no mp3_url for', songs[startIndex].mp3_title)
      return
    }
    queueRef.current = songs
    indexRef.current = startIndex
    setQueue(songs)
    setCurrentSong(songs[startIndex])
    setPosition(0)
    setPlayerError(null)
    addToRecent(songs[startIndex])
    player.replace(url)
    updateLockScreenMetadataSafe(player, songs[startIndex])
    player.play()
    setIsPlaying(true)
  }, [player, addToRecent])

  const playQueue = useCallback((songs: Song[], startIndex = 0) => {
    if (songs.length === 0) return
    startPlayback(songs, startIndex)
  }, [startPlayback])

  const playSong = useCallback((song: Song, songs?: Song[]) => {
    const q = songs && songs.length > 0 ? songs : [song]
    const idx = q.findIndex(s => s.id === song.id)
    playQueue(q, idx >= 0 ? idx : 0)
  }, [playQueue])

  const togglePlayPause = useCallback(() => {
    if (status.playing) player.pause()
    else player.play()
  }, [player, status.playing])

  const playNext = useCallback(() => {
    const q = queueRef.current
    if (q.length === 0) return
    let nextIdx: number
    if (shuffleRef.current) {
      nextIdx = Math.floor(Math.random() * q.length)
    } else {
      nextIdx = indexRef.current + 1
      if (nextIdx >= q.length) {
        if (repeatRef.current) nextIdx = 0
        else return
      }
    }
    indexRef.current = nextIdx
    setCurrentSong(q[nextIdx])
    setPosition(0)
    addToRecent(q[nextIdx])
    if (!q[nextIdx].mp3_url) return
    player.replace(q[nextIdx].mp3_url)
    updateLockScreenMetadataSafe(player, q[nextIdx])
    player.play()
    setIsPlaying(true)
  }, [player, addToRecent])

  const playPrevious = useCallback(() => {
    const q = queueRef.current
    if (q.length === 0) return
    let prevIdx = indexRef.current - 1
    if (prevIdx < 0) prevIdx = q.length - 1
    indexRef.current = prevIdx
    setCurrentSong(q[prevIdx])
    setPosition(0)
    addToRecent(q[prevIdx])
    if (!q[prevIdx].mp3_url) return
    player.replace(q[prevIdx].mp3_url)
    updateLockScreenMetadataSafe(player, q[prevIdx])
    player.play()
    setIsPlaying(true)
  }, [player, addToRecent])

  const seekTo = useCallback(async (seconds: number) => {
    setPosition(seconds)
    try { await player.seekTo(seconds) } catch (err) { console.warn('seek failed', err) }
  }, [player])

  const toggleRepeat = useCallback(() => {
    repeatRef.current = !repeatRef.current
    setIsRepeat(repeatRef.current)
  }, [])

  const toggleShuffle = useCallback(() => {
    shuffleRef.current = !shuffleRef.current
    setIsShuffle(shuffleRef.current)
  }, [])

  useEffect(() => {
    setPosition(status.currentTime)
    if (status.duration > 0) setDuration(status.duration)
    setIsPlaying(status.playing)
    if (status.error) {
      setPlayerError(status.error)
      console.warn('expo-audio error:', status.error)
    }
    if (status.didJustFinish) {
      if (justFinishedRef.current) return
      justFinishedRef.current = true
      const q = queueRef.current
      const atEnd = indexRef.current + 1 >= q.length
      if (shuffleRef.current || (repeatRef.current && atEnd) || !atEnd) {
        playNext()
      } else {
        setIsPlaying(false)
      }
    } else {
      justFinishedRef.current = false
    }
  }, [status, playNext])

  return (
    <PlayerContext.Provider value={{
      currentSong, queue, isPlaying, position, duration, playerError,
      playSong, playQueue, togglePlayPause, playNext, playPrevious, seekTo,
      isRepeat, isShuffle, toggleRepeat, toggleShuffle,
      recentIds, addToRecent, clearRecents,
    }}>
      {children}
    </PlayerContext.Provider>
  )
}

export function usePlayer() {
  return useContext(PlayerContext)
}