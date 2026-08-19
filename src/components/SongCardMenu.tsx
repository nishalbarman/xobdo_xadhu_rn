import React, { useState } from 'react'
import { useRouter } from 'expo-router'
import { Modal, View, Text, TouchableOpacity, StyleSheet, TextInput, ScrollView, Alert } from 'react-native'
import Share from 'react-native-share'
import Icon from './Icon'
import { useTheme } from '../theme'
import { Song } from '../utils/constants'
import { usePlaylists } from '../context/PlaylistsContext'
import { useDownloads } from '../context/DownloadsContext'

interface Props {
  song: Song | null
  visible: boolean
  onClose: () => void
}

export default function SongCardMenu({ song, visible, onClose }: Props) {
  const router = useRouter()
  const { theme } = useTheme()
  const { playlists, createPlaylist, addSong } = usePlaylists()
  const { downloadSong, isDownloaded, downloading } = useDownloads()
  const [screen, setScreen] = useState<'main' | 'playlist'>('main')
  const [newName, setNewName] = useState('')

  const close = () => {
    setScreen('main')
    setNewName('')
    onClose()
  }

  if (!song) return null

  const handleShare = async () => {
    close()
    try {
      await Share.open({
        title: song.mp3_title,
        message: `${song.mp3_title} - ${song.mp3_artist}\n${song.mp3_url}`,
        url: song.mp3_url,
      })
    } catch {}
  }

  const handleDownload = () => {
    close()
    if (isDownloaded(song.id)) {
      Alert.alert('Already downloaded', 'This story is already in your downloads.')
      return
    }
    downloadSong(song)
  }

  const handleReport = () => {
    close()
    router.push({ pathname: '/report', params: { songId: String(song.id), songTitle: song.mp3_title } })
  }

  const handleCreatePlaylist = async () => {
    if (!newName.trim()) return
    await createPlaylist(newName)
    setNewName('')
    Alert.alert('Playlist created', `"${newName.trim()}" created. Tap it to add this story.`)
  }

  const handleAddToPlaylist = async (playlistId: string) => {
    const ok = await addSong(playlistId, song)
    close()
    Alert.alert(ok ? 'Added' : 'Already in playlist', ok ? 'Story added to playlist.' : 'This story is already in the playlist.')
  }

  const downloadState = downloading[song.id]
  const downloaded = isDownloaded(song.id)

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={close}>
      <TouchableOpacity style={styles.backdrop} activeOpacity={1} onPress={close}>
        <TouchableOpacity activeOpacity={1} style={[styles.sheet, { backgroundColor: theme.card }]}>
          <View style={[styles.header, { borderBottomColor: theme.border }]}>
            <Text style={[styles.songTitle, { color: theme.title }]} numberOfLines={1}>{song.mp3_title}</Text>
            <Text style={[styles.songArtist, { color: theme.subTitle }]} numberOfLines={1}>{song.mp3_artist}</Text>
          </View>

          {screen === 'main' ? (
            <>
              <MenuItem icon="folder" label="Add to Playlist" color={theme.title} onPress={() => setScreen('playlist')} />
              <MenuItem icon={downloaded ? 'check' : 'download'} label={downloadState !== undefined ? `Downloading... ${downloadState}%` : downloaded ? 'Downloaded' : 'Download'}
                color={theme.title} onPress={handleDownload} />
              <MenuItem icon="share" label="Share" color={theme.title} onPress={handleShare} />
              <MenuItem icon="flag" label="Report" color={theme.title} onPress={handleReport} />
            </>
          ) : (
            <>
              <View style={styles.playlistHeader}>
                <Text style={[styles.sectionLabel, { color: theme.subTitle }]}>Add to playlist</Text>
                <TouchableOpacity onPress={() => setScreen('main')}>
                  <Text style={[styles.backLink, { color: theme.accent }]}>‹ Back</Text>
                </TouchableOpacity>
              </View>
              <View style={[styles.createRow, { borderColor: theme.border }]}>
                <TextInput
                  style={[styles.createInput, { color: theme.title }]}
                  placeholder="New playlist name..."
                  placeholderTextColor={theme.subTitle}
                  value={newName}
                  onChangeText={setNewName}
                  onSubmitEditing={handleCreatePlaylist}
                />
                <TouchableOpacity onPress={handleCreatePlaylist} disabled={!newName.trim()}>
                  <Text style={[styles.createBtn, { color: newName.trim() ? theme.accent : theme.subTitle }]}>Create</Text>
                </TouchableOpacity>
              </View>
              <ScrollView style={styles.playlistList}>
                {playlists.length === 0 && (
                  <Text style={[styles.emptyText, { color: theme.subTitle }]}>No playlists yet. Create one above.</Text>
                )}
                {playlists.map(p => (
                  <TouchableOpacity key={p.id} style={[styles.playlistRow, { borderBottomColor: theme.border }]}
                    onPress={() => handleAddToPlaylist(p.id)}>
                    <Text style={[styles.playlistName, { color: theme.title }]} numberOfLines={1}>{p.name}</Text>
                    <Text style={[styles.playlistCount, { color: theme.subTitle }]}>{p.songs.length} stories</Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </>
          )}
        </TouchableOpacity>
      </TouchableOpacity>
    </Modal>
  )
}

function MenuItem({ icon, label, color, onPress }: { icon: React.ComponentProps<typeof Icon>['name']; label: string; color: string; onPress: () => void }) {
  return (
    <TouchableOpacity style={styles.menuItem} onPress={onPress}>
      <Icon name={icon} size={20} color={color} style={styles.menuIcon} />
      <Text style={[styles.menuLabel, { color }]}>{label}</Text>
    </TouchableOpacity>
  )
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  sheet: { borderTopLeftRadius: 20, borderTopRightRadius: 20, paddingBottom: 30, maxHeight: '70%' },
  header: { padding: 16, borderBottomWidth: 0.5 },
  songTitle: { fontSize: 16, fontWeight: 'bold' },
  songArtist: { fontSize: 13, marginTop: 2 },
  menuItem: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, paddingVertical: 15 },
  menuIcon: { width: 36 },
  menuLabel: { fontSize: 15 },
  playlistHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingTop: 14 },
  sectionLabel: { fontSize: 13, fontWeight: '600' },
  backLink: { fontSize: 14, fontWeight: '600' },
  createRow: { flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderRadius: 10, marginHorizontal: 20, marginTop: 12, paddingHorizontal: 12 },
  createInput: { flex: 1, height: 42, fontSize: 14 },
  createBtn: { fontSize: 14, fontWeight: '700', padding: 8 },
  playlistList: { marginTop: 8, paddingHorizontal: 20 },
  playlistRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 14, borderBottomWidth: 0.5 },
  playlistName: { fontSize: 15, flex: 1, marginRight: 12 },
  playlistCount: { fontSize: 12 },
  emptyText: { fontSize: 13, textAlign: 'center', paddingVertical: 24 },
})