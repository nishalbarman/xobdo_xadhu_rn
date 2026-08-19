import React, { useEffect, useState } from 'react'
import { View, FlatList, StyleSheet } from 'react-native'
import { useTheme } from '../../theme'
import { apiRequest } from '../../api/client'
import { METHODS } from '../../api/config'
import { Playlist } from '../../utils/constants'
import PlaylistCard from '../../components/PlaylistCard'
import LoadingIndicator from '../../components/LoadingIndicator'
import { useRouter } from 'expo-router'
import Screen from '../../components/Screen'

export default function PlaylistListScreen() {
  const router = useRouter()
  const { theme } = useTheme()
  const [playlists, setPlaylists] = useState<Playlist[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    apiRequest(METHODS.PLAYLISTS).then(res => {
      if (res.success) setPlaylists(res.data as Playlist[])
      setLoading(false)
    })
  }, [])

  if (loading) return <LoadingIndicator />

  return (
    <Screen title="Playlists">
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <FlatList
        data={playlists}
        numColumns={2}
        columnWrapperStyle={{ paddingHorizontal: 16, gap: 12 }}
        contentContainerStyle={{ paddingVertical: 16 }}
        keyExtractor={item => item.id.toString()}
        renderItem={({ item }) => (
          <PlaylistCard playlist={item} onPress={() => router.push({ pathname: '/song-list', params: { type: 'playlist', id: String(item.id), title: item.playlist_name } })} />
        )}
      />
    </View>
    </Screen>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1 },
})
