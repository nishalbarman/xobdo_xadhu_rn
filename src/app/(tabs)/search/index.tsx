import React, { useState, useCallback } from 'react'
import { View, Text, TextInput, FlatList, TouchableOpacity, StyleSheet, ActivityIndicator } from 'react-native'
import { useTheme } from '../../../theme'
import { apiRequest } from '../../../api/client'
import { METHODS } from '../../../api/config'
import { Song, Artist, Album } from '../../../utils/constants'
import { usePlayer } from '../../../context/PlayerContext'
import { useAuth } from '../../../context/AuthContext'
import { useSongMenu } from '../../../hooks/useSongMenu'
import Icon from '../../../components/Icon'
import SongCard from '../../../components/SongCard'
import ArtistCard from '../../../components/ArtistCard'
import AlbumCard from '../../../components/AlbumCard'
import { useRouter } from 'expo-router'
import Screen from '../../../components/Screen'

export default function SearchScreen() {
  const router = useRouter()
  const { theme } = useTheme()
  const { playQueue } = usePlayer()
  const { user } = useAuth()
  const { openMenu, menu } = useSongMenu()
  const [query, setQuery] = useState('')
  const [songs, setSongs] = useState<Song[]>([])
  const [artists, setArtists] = useState<Artist[]>([])
  const [albums, setAlbums] = useState<Album[]>([])
  const [searched, setSearched] = useState(false)
  const [loading, setLoading] = useState(false)

  const search = useCallback(async (text: string) => {
    if (!text.trim()) return
    setLoading(true)
    setSearched(true)
    const res = await apiRequest(METHODS.SEARCH, {
      search_text: text,
      search_type: 'song',
      page: '1',
      user_id: user?.user_id || '0',
    })
    if (res.raw) {
      setSongs(res.raw.search_songs || [])
      setArtists(res.raw.search_artist || [])
      setAlbums(res.raw.search_album || [])
    } else {
      setSongs([])
      setArtists([])
      setAlbums([])
    }
    setLoading(false)
  }, [user])

  const renderSection = (title: string) => (
    <Text style={[styles.sectionTitle, { color: theme.title }]}>{title}</Text>
  )

  return (
    <Screen title="Search" showBack={false}>
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <View style={[styles.searchBar, { backgroundColor: theme.subBackground, borderColor: theme.border }]}>
        <TextInput
          style={[styles.input, { color: theme.title }]}
          placeholder="Search stories, authors..."
          placeholderTextColor={theme.subTitle}
          value={query}
          onChangeText={setQuery}
          onSubmitEditing={() => search(query)}
          returnKeyType="search"
        />
        {query ? (
          <TouchableOpacity onPress={() => { setQuery(''); setSongs([]); setArtists([]); setAlbums([]); setSearched(false) }}>
            <Icon name="close" size={20} color={theme.subTitle} />
          </TouchableOpacity>
        ) : null}
      </View>

      {loading ? (
        <ActivityIndicator style={{ marginTop: 40 }} color={theme.accent} />
      ) : (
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
          ListHeaderComponent={
            <>
              {searched && artists.length > 0 && (
                <View>
                  {renderSection(`Authors (${artists.length})`)}
                  <FlatList
                    data={artists}
                    numColumns={2}
                    scrollEnabled={false}
                    columnWrapperStyle={{ paddingHorizontal: 16, gap: 12 }}
                    contentContainerStyle={{ paddingVertical: 8 }}
                    keyExtractor={item => item.id.toString()}
                    renderItem={({ item }) => (
                      <ArtistCard artist={item} onPress={() => router.push({ pathname: '/song-list', params: { type: 'artist', id: String(item.artist_name), title: item.artist_name } })} />
                    )}
                  />
                </View>
              )}
              {searched && albums.length > 0 && (
                <View>
                  {renderSection(`Collections (${albums.length})`)}
                  <FlatList
                    data={albums}
                    numColumns={2}
                    scrollEnabled={false}
                    columnWrapperStyle={{ paddingHorizontal: 16, gap: 12 }}
                    contentContainerStyle={{ paddingVertical: 8 }}
                    keyExtractor={item => item.id.toString()}
                    renderItem={({ item }) => (
                      <AlbumCard album={item} onPress={() => router.push({ pathname: '/song-list', params: { type: 'album', id: String(item.id), title: item.album_name } })} />
                    )}
                  />
                </View>
              )}
              {searched && songs.length > 0 && renderSection(`Stories (${songs.length})`)}
            </>
          }
          ListEmptyComponent={
            <View style={styles.empty}>
              <Text style={[styles.emptyText, { color: theme.subTitle }]}>
                {searched && !loading ? 'No results found' : 'Search for stories and authors'}
              </Text>
            </View>
          }
          contentContainerStyle={{ paddingBottom: 20 }}
        />
      )}
      {menu}
    </View>
    </Screen>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  searchBar: { flexDirection: 'row', alignItems: 'center', margin: 16, borderWidth: 1, borderRadius: 12, paddingHorizontal: 12 },
  input: { flex: 1, height: 44, fontSize: 16 },
  clear: { padding: 4 },
  sectionTitle: { fontSize: 16, fontWeight: 'bold', paddingHorizontal: 16, paddingTop: 12, paddingBottom: 4 },
  empty: { alignItems: 'center', paddingTop: 40 },
  emptyText: { fontSize: 15 },
})