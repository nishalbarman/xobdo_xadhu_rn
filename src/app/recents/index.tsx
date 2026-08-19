import React, { useState, useCallback } from 'react'
import { View, FlatList, StyleSheet } from 'react-native'
import { useTheme } from '../../theme'
import { apiRequest } from '../../api/client'
import { METHODS } from '../../api/config'
import { Song } from '../../utils/constants'
import { usePlayer } from '../../context/PlayerContext'
import { useAuth } from '../../context/AuthContext'
import { useFocusEffect } from '@react-navigation/native'
import { useSongMenu } from '../../hooks/useSongMenu'
import SongCard from '../../components/SongCard'
import LoadingIndicator from '../../components/LoadingIndicator'
import ErrorView from '../../components/ErrorView'
import Screen from '../../components/Screen'

export default function RecentsScreen() {
  const { theme } = useTheme()
  const { playQueue, recentIds } = usePlayer()
  const { user } = useAuth()
  const { openMenu, menu } = useSongMenu()
  const [songs, setSongs] = useState<Song[]>([])
  const [loading, setLoading] = useState(true)

  const load = useCallback(async () => {
    if (recentIds.length === 0) {
      setSongs([])
      setLoading(false)
      return
    }
    const res = await apiRequest(METHODS.RECENT, {
      songs_ids: recentIds.join(','),
      page: '1',
      user_id: user?.user_id || '0',
    })
    if (res.success && res.data.length > 0) setSongs(res.data[0].songs_list || [])
    setLoading(false)
  }, [recentIds, user])

  useFocusEffect(useCallback(() => { load() }, [load]))

  if (loading) return <LoadingIndicator />

  return (
    <Screen title="Recently Played">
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
        ListEmptyComponent={<ErrorView message="Nothing played yet" />}
      />
      {menu}
    </View>
    </Screen>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1 },
})