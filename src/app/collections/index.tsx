import React, { useEffect, useState } from 'react'
import { View, FlatList, StyleSheet } from 'react-native'
import { useTheme } from '../../theme'
import { apiRequest } from '../../api/client'
import { METHODS } from '../../api/config'
import { Album } from '../../utils/constants'
import AlbumCard from '../../components/AlbumCard'
import LoadingIndicator from '../../components/LoadingIndicator'
import { useRouter } from 'expo-router'
import Screen from '../../components/Screen'

export default function AlbumListScreen() {
  const router = useRouter()
  const { theme } = useTheme()
  const [albums, setAlbums] = useState<Album[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    apiRequest(METHODS.ALBUMS).then(res => {
      if (res.success) setAlbums(res.data as Album[])
      setLoading(false)
    })
  }, [])

  if (loading) return <LoadingIndicator />

  return (
    <Screen title="Collections">
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <FlatList
        data={albums}
        numColumns={2}
        columnWrapperStyle={{ paddingHorizontal: 16, gap: 12 }}
        contentContainerStyle={{ paddingVertical: 16 }}
        keyExtractor={item => item.id.toString()}
        renderItem={({ item }) => (
          <AlbumCard album={item} onPress={() => router.push({ pathname: '/song-list', params: { type: 'album', id: String(item.id), title: item.album_name } })} />
        )}
      />
    </View>
    </Screen>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1 },
})
