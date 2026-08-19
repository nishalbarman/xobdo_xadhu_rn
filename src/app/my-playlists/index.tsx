import React from 'react'
import { View, Text, FlatList, TouchableOpacity, StyleSheet, Alert } from 'react-native'
import { useTheme } from '../../theme'
import { usePlaylists } from '../../context/PlaylistsContext'
import { useSongMenu } from '../../hooks/useSongMenu'
import { useRouter } from 'expo-router'
import Screen from '../../components/Screen'

export default function MyPlaylistScreen() {
  const router = useRouter()
  const { theme } = useTheme()
  const { playlists, deletePlaylist } = usePlaylists()
  const { menu } = useSongMenu()

  const confirmDelete = (id: string, name: string) => {
    Alert.alert('Delete playlist', `Delete "${name}"?`, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => deletePlaylist(id) },
    ])
  }

  return (
    <Screen title="My Playlists">
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <FlatList
        data={playlists}
        keyExtractor={item => item.id}
        contentContainerStyle={{ paddingVertical: 8 }}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={[styles.emptyText, { color: theme.subTitle }]}>No playlists yet. Use the ⋯ menu on any story to create one.</Text>
          </View>
        }
        renderItem={({ item }) => (
          <TouchableOpacity style={[styles.row, { backgroundColor: theme.card, borderBottomColor: theme.border }]}
            onPress={() => router.push({ pathname: '/song-list', params: { type: 'myplaylist', id: String(item.id), title: item.name } })}>
            <View style={[styles.iconBox, { backgroundColor: theme.accent_50 }]}>
              <Text style={styles.icon}>📁</Text>
            </View>
            <View style={styles.info}>
              <Text style={[styles.name, { color: theme.title }]} numberOfLines={1}>{item.name}</Text>
              <Text style={[styles.count, { color: theme.subTitle }]}>{item.songs.length} stories</Text>
            </View>
            <TouchableOpacity style={styles.deleteBtn} onPress={() => confirmDelete(item.id, item.name)}>
              <Text style={[styles.deleteText, { color: theme.subTitle }]}>🗑</Text>
            </TouchableOpacity>
          </TouchableOpacity>
        )}
      />
      {menu}
    </View>
    </Screen>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  row: { flexDirection: 'row', alignItems: 'center', padding: 12, marginHorizontal: 12, marginVertical: 4, borderRadius: 12 },
  iconBox: { width: 48, height: 48, borderRadius: 10, justifyContent: 'center', alignItems: 'center' },
  icon: { fontSize: 22 },
  info: { flex: 1, marginLeft: 12 },
  name: { fontSize: 15, fontWeight: '600' },
  count: { fontSize: 12, marginTop: 2 },
  deleteBtn: { padding: 8 },
  deleteText: { fontSize: 18 },
  empty: { padding: 32, alignItems: 'center' },
  emptyText: { fontSize: 14, textAlign: 'center' },
})