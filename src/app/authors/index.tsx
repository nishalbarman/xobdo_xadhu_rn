import React, { useEffect, useState } from 'react'
import { View, FlatList, StyleSheet } from 'react-native'
import { useTheme } from '../../theme'
import { apiRequest } from '../../api/client'
import { METHODS } from '../../api/config'
import { Artist } from '../../utils/constants'
import ArtistCard from '../../components/ArtistCard'
import LoadingIndicator from '../../components/LoadingIndicator'
import { useRouter } from 'expo-router'
import Screen from '../../components/Screen'

export default function ArtistListScreen() {
  const router = useRouter()
  const { theme } = useTheme()
  const [artists, setArtists] = useState<Artist[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    apiRequest(METHODS.ARTISTS).then(res => {
      if (res.success) setArtists(res.data as Artist[])
      setLoading(false)
    })
  }, [])

  if (loading) return <LoadingIndicator />

  return (
    <Screen title="Authors">
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <FlatList
        data={artists}
        numColumns={3}
        columnWrapperStyle={{ paddingHorizontal: 16, justifyContent: 'space-between' }}
        contentContainerStyle={{ paddingVertical: 16, gap: 16 }}
        keyExtractor={item => item.id.toString()}
        renderItem={({ item }) => (
          <ArtistCard artist={item} onPress={() => router.push({ pathname: '/song-list', params: { type: 'artist', id: String(item.artist_name), title: item.artist_name } })} />
        )}
      />
    </View>
    </Screen>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1 },
})
