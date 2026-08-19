import React, { useState } from 'react'
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert } from 'react-native'
import { useTheme } from '../../theme'
import { apiRequest } from '../../api/client'
import { METHODS } from '../../api/config'
import { useAuth } from '../../context/AuthContext'
import { usePlayer } from '../../context/PlayerContext'
import { useLocalSearchParams } from 'expo-router'
import Screen from '../../components/Screen'

export default function ReportScreen() {
  
  const { theme } = useTheme()
  const { user } = useAuth()
  const { currentSong } = usePlayer()
  const { songId: songIdParam, songTitle: songTitleParam } = useLocalSearchParams<{ songId?: string; songTitle?: string }>()
  const songId = songIdParam ?? currentSong?.id
  const songTitle = songTitleParam ?? currentSong?.mp3_title
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async () => {
    if (!message) { Alert.alert('Error', 'Please describe the issue'); return }
    if (!songId) {
      Alert.alert('No story selected', 'Open this screen from a story\'s ⋯ menu to report it.')
      return
    }
    setLoading(true)
    const res = await apiRequest(METHODS.REPORT, {
      user_id: user?.user_id || '0',
      song_id: songId.toString(),
      report: message,
    })
    setLoading(false)
    if (res.success) {
      Alert.alert('Success', 'Report submitted')
      setMessage('')
    } else Alert.alert('Error', res.message || 'Failed')
  }

  return (
    <Screen title="Report Issue">
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <View style={styles.form}>
        {songTitle ? (
          <Text style={[styles.context, { color: theme.subTitle }]} numberOfLines={1}>
            Reporting: {songTitle}
          </Text>
        ) : (
          <Text style={[styles.context, { color: theme.subTitle }]}>
            Open this screen from a story's ⋯ menu to report it.
          </Text>
        )}
        <TextInput
          style={[styles.textArea, { backgroundColor: theme.subBackground, color: theme.title, borderColor: theme.border }]}
          placeholder="Describe the issue..."
          placeholderTextColor={theme.subTitle}
          value={message}
          onChangeText={setMessage}
          multiline
          textAlignVertical="top"
        />
        <TouchableOpacity style={[styles.button, { backgroundColor: theme.accent }]} onPress={handleSubmit} disabled={loading}>
          <Text style={styles.buttonText}>{loading ? 'Submitting...' : 'Submit Report'}</Text>
        </TouchableOpacity>
      </View>
    </View>
    </Screen>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  form: { padding: 16 },
  context: { fontSize: 13, marginBottom: 12 },
  textArea: { height: 150, borderWidth: 1, borderRadius: 12, padding: 16, fontSize: 16, marginBottom: 16 },
  button: { height: 50, borderRadius: 12, justifyContent: 'center', alignItems: 'center' },
  buttonText: { color: '#FFFFFF', fontSize: 16, fontWeight: '600' },
})