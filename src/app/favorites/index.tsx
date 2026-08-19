import React, { useState, useCallback } from 'react'
import { View, FlatList, StyleSheet } from 'react-native'
import { useTheme } from '../../theme'
import { apiRequest } from '../../api/client'
import { METHODS } from '../../api/config'
import { Song } from '../../utils/constants'
import { useAuth } from '../../context/AuthContext'
import { usePlayer } from '../../context/PlayerContext'
import { useFavorites } from '../../context/FavoritesContext'
import { useFocusEffect } from '@react-navigation/native'
import { useSongMenu } from '../../hooks/useSongMenu'
import SongCard from '../../components/SongCard'
import LoadingIndicator from '../../components/LoadingIndicator'
import ErrorView from '../../components/ErrorView'
import Screen from '../../components/Screen'

export default function FavoritesScreen() {
  const { theme } = useTheme()
  const { user } = useAuth()
  const { playQueue } = usePlayer()
  const { loadFavorites, favorites } = useFavorites()
  const { openMenu, menu } = useSongMenu()
  const [songs, setSongs] = useState<Song[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const load = useCallback(async () => {
    setError('')
    await loadFavorites()
    const res = await apiRequest(METHODS.GET_FAV, { page: '1', user_id: user?.user_id || '0' })
    if (res.success && res.data.length > 0 && res.data[0].songs_list) {
      setSongs(res.data[0].songs_list)
    } else if (res.success) {
      setSongs([])
    } else {
      setError(res.message || 'Failed to load')
    }
    setLoading(false)
  }, [user, loadFavorites])

  useFocusEffect(useCallback(() => { load() }, [load]))

  if (loading) return <LoadingIndicator />
  if (error) return <ErrorView message={error} onRetry={load} />

  return (
    <Screen title="Favorites">
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <FlatList
        data={songs}
        keyExtractor={item => item.id.toString()}
        renderItem={({ item }) => (
          <SongCard
            song={item}
            onPress={() => playQueue(songs, songs.findIndex(s => s.id === item.id))}
            onMenu={() => openMenu(item)}
          />
        )}
        ListEmptyComponent={<ErrorView message={favorites.length > 0 ? 'Loading favorites...' : 'No favorites yet'} />}
      />
      {menu}
    </View>
    </Screen>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1 },
})