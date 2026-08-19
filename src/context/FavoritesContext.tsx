import React, { createContext, useContext, useState, useCallback, ReactNode, useEffect } from 'react'
import { apiRequest } from '../api/client'
import { METHODS } from '../api/config'
import { getItem, setItem, KEYS } from '../utils/storage'
import { useAuth } from './AuthContext'

interface FavoritesContextType {
  favorites: number[]
  toggleFav: (songId: number) => Promise<void>
  isFav: (songId: number) => boolean
  loadFavorites: () => Promise<void>
}

const FavoritesContext = createContext<FavoritesContextType>({} as FavoritesContextType)

export function FavoritesProvider({ children }: { children: ReactNode }) {
  const [favorites, setFavorites] = useState<number[]>([])
  const { user } = useAuth()

  const loadFavorites = useCallback(async () => {
    const stored = await getItem<number[]>(KEYS.FAVORITES)
    if (stored) setFavorites(stored)
  }, [])

  useEffect(() => { loadFavorites() }, [loadFavorites])

  const toggleFav = useCallback(async (songId: number) => {
    const isFav = favorites.includes(songId)
    const type = isFav ? 'remove' : 'add'
    const userId = user?.user_id || '0'
    await apiRequest(METHODS.FAV, { post_id: songId.toString(), type, user_id: userId })
    const updated = isFav
      ? favorites.filter(id => id !== songId)
      : [...favorites, songId]
    setFavorites(updated)
    await setItem(KEYS.FAVORITES, updated)
  }, [favorites, user])

  const isFav = useCallback((songId: number) => favorites.includes(songId), [favorites])

  return (
    <FavoritesContext.Provider value={{ favorites, toggleFav, isFav, loadFavorites }}>
      {children}
    </FavoritesContext.Provider>
  )
}

export function useFavorites() {
  return useContext(FavoritesContext)
}
