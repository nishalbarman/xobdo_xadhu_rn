import React, { useEffect, useState, useCallback } from 'react'
import { View, Text, Image, FlatList, StyleSheet } from 'react-native'
import { useTheme } from '../../theme'
import { apiRequest } from '../../api/client'
import { METHODS } from '../../api/config'
import { Song } from '../../utils/constants'
import { usePlayer } from '../../context/PlayerContext'
import { useAuth } from '../../context/AuthContext'
import { usePlaylists } from '../../context/PlaylistsContext'
import { useSongMenu } from '../../hooks/useSongMenu'
import SongCard from '../../components/SongCard'
import LoadingIndicator from '../../components/LoadingIndicator'
import ErrorView from '../../components/ErrorView'
import { useLocalSearchParams } from 'expo-router'
import Screen from '../../components/Screen'

interface AlbumInfo {
  aid: number
  album_name: string
  album_image: string
  album_cover: string
  album_image_thumb: string
  total_songs: number
}

export default function SongListScreen() {
  const { type, id, title } = useLocalSearchParams<{ type: string; id: string; title: string }>()
  const { theme } = useTheme()
  const { playQueue } = usePlayer()
  const { user } = useAuth()
  const { getPlaylist } = usePlaylists()
  const { openMenu, menu } = useSongMenu()
  const [songs, setSongs] = useState<Song[]>([])
  const [albumInfo, setAlbumInfo] = useState<AlbumInfo | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [page, setPage] = useState(1)
  const [hasMore, setHasMore] = useState(true)
  const userId = user?.user_id || '0'


  const loadSongs = useCallback(async (pageNum: number) => {
    setLoading(true)
    setError('')
    let res
    if (type === 'myplaylist') {
      const pl = getPlaylist(id)
      if (pl) {
        setSongs(pl.songs)
        setHasMore(false)
        setLoading(false)
        return
      }
      setLoading(false)
      return
    }
    switch (type) {
      case 'category':
        res = await apiRequest(METHODS.CAT_SONGS, { cat_id: id.toString(), page: pageNum.toString(), user_id: userId })
        break
      case 'album':
        res = await apiRequest(METHODS.ALBUM_SONGS, { album_id: id.toString(), page: pageNum.toString(), user_id: userId })
        break
      case 'artist':
        res = await apiRequest(METHODS.ARTIST_SONGS, { artist_name: id.toString(), page: pageNum.toString(), user_id: userId })
        break
      case 'playlist':
        res = await apiRequest(METHODS.PLAYLIST_SONGS, { playlist_id: id.toString(), page: pageNum.toString(), user_id: userId })
        break
      case 'banner':
        res = await apiRequest(METHODS.BANNER_SONGS, { banner_id: id.toString(), page: pageNum.toString(), user_id: userId })
        break
      case 'latest':
      default:
        res = await apiRequest(METHODS.LATEST, { page: pageNum.toString(), user_id: userId })
        break
    }
    if (res.success) {
      const first = res.data.length > 0 ? res.data[0] : null
      const list = first && first.songs_list ? first.songs_list : (res.data as Song[])
      setAlbumInfo(type === 'album' && first && first.album_info ? first.album_info : null)
      setSongs(prev => pageNum === 1 ? list : [...prev, ...list])
      setHasMore(list.length >= 20)
    } else {
      setError(res.message || 'Failed to load')
    }
    setLoading(false)
  }, [type, id, userId, getPlaylist])

  useEffect(() => { loadSongs(1) }, [loadSongs])

  const loadMore = () => {
    if (!loading && hasMore && type !== 'myplaylist') {
      const nextPage = page + 1
      setPage(nextPage)
      loadSongs(nextPage)
    }
  }

  if (loading && page === 1) return <LoadingIndicator />
  if (error) return <ErrorView message={error} onRetry={() => loadSongs(1)} />

  const episodeLabel = albumInfo && albumInfo.total_songs > 0
    ? `${albumInfo.total_songs} ${albumInfo.total_songs === 1 ? 'Episode' : 'Episodes'}`
    : ''

  return (
    <Screen title={title}>
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <FlatList
        data={songs}
        keyExtractor={(item, index) => `${item.id}-${index}`}
        ListHeaderComponent={albumInfo ? (
          <View style={styles.banner}>
            <Image
              source={{ uri: albumInfo.album_cover || albumInfo.album_image }}
              style={styles.bannerImage}
              defaultSource={require('../../assets/placeholder.png')}
            />
            <View style={styles.bannerOverlay} />
            <View style={styles.bannerInfo}>
              <Text style={[styles.bannerTitle, { color: '#fff' }]} numberOfLines={2}>
                {albumInfo.album_name}
              </Text>
              {episodeLabel ? (
                <Text style={styles.bannerSub}>{episodeLabel}</Text>
              ) : null}
            </View>
          </View>
        ) : null}
        renderItem={({ item }) => (
          <SongCard
            song={item}
            onPress={() => playQueue(songs, songs.findIndex(s => s.id === item.id))}
            onMenu={() => openMenu(item)}
          />
        )}
        onEndReached={loadMore}
        onEndReachedThreshold={0.5}
        contentContainerStyle={{ paddingVertical: 8 }}
        ListEmptyComponent={<ErrorView message="No stories found" />}
      />
      {menu}
    </View>
    </Screen>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  banner: {
    height: 190,
    margin: 12,
    borderRadius: 16,
    overflow: 'hidden',
  },
  bannerImage: {
    width: '100%',
    height: '100%',
  },
  bannerOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.45)',
  },
  bannerInfo: {
    position: 'absolute',
    left: 14,
    right: 14,
    bottom: 12,
  },
  bannerTitle: {
    fontSize: 20,
    fontWeight: '700',
    letterSpacing: -0.2,
  },
  bannerSub: {
    marginTop: 4,
    fontSize: 13,
    fontWeight: '600',
    color: 'rgba(255,255,255,0.85)',
  },
})