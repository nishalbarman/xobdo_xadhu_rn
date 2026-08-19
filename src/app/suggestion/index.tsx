import React, { useState } from 'react'
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert } from 'react-native'
import { useTheme } from '../../theme'
import { apiRequest } from '../../api/client'
import { METHODS } from '../../api/config'
import { useAuth } from '../../context/AuthContext'
import Screen from '../../components/Screen'

export default function SuggestionScreen() {
  const { theme } = useTheme()
  const { user } = useAuth()
  const [title, setTitle] = useState('')
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async () => {
    if (!title) { Alert.alert('Error', 'Please enter a story title'); return }
    setLoading(true)
    const res = await apiRequest(METHODS.SUGGESTION, {
      user_id: user?.user_id || '0',
      song_title: title,
      message: message || title,
    })
    setLoading(false)
    if (res.success) {
      Alert.alert('Success', 'Suggestion submitted')
      setTitle(''); setMessage('')
    } else Alert.alert('Error', res.message || 'Failed')
  }

  return (
    <Screen title="Suggest a Story">
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <View style={styles.form}>
        <TextInput style={[styles.input, { backgroundColor: theme.subBackground, color: theme.title, borderColor: theme.border }]} placeholder="Story Title" placeholderTextColor={theme.subTitle} value={title} onChangeText={setTitle} />
        <TextInput style={[styles.textArea, { backgroundColor: theme.subBackground, color: theme.title, borderColor: theme.border }]} placeholder="Additional details (optional)..." placeholderTextColor={theme.subTitle} value={message} onChangeText={setMessage} multiline textAlignVertical="top" />
        <TouchableOpacity style={[styles.button, { backgroundColor: theme.accent }]} onPress={handleSubmit} disabled={loading}>
          <Text style={styles.buttonText}>{loading ? 'Submitting...' : 'Submit Suggestion'}</Text>
        </TouchableOpacity>
      </View>
    </View>
    </Screen>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  form: { padding: 16 },
  input: { height: 50, borderWidth: 1, borderRadius: 12, paddingHorizontal: 16, fontSize: 16, marginBottom: 16 },
  textArea: { height: 120, borderWidth: 1, borderRadius: 12, padding: 16, fontSize: 16, marginBottom: 16 },
  button: { height: 50, borderRadius: 12, justifyContent: 'center', alignItems: 'center' },
  buttonText: { color: '#FFFFFF', fontSize: 16, fontWeight: '600' },
})
