import React, { useState } from 'react'
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert } from 'react-native'
import { useTheme } from '../../theme'
import { apiRequest } from '../../api/client'
import { METHODS } from '../../api/config'
import { useRouter } from 'expo-router'
import Screen from '../../components/Screen'

export default function ForgotPasswordScreen() {
  const router = useRouter()
  const { theme } = useTheme()
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async () => {
    if (!email) { Alert.alert('Error', 'Enter your email'); return }
    setLoading(true)
    const res = await apiRequest(METHODS.FORGOT_PASSWORD, { user_email: email })
    setLoading(false)
    Alert.alert(res.success ? 'Success' : 'Error', res.message || 'Check your email')
    if (res.success) router.back()
  }

  return (
    <Screen title="Reset Password">
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <Text style={[styles.title, { color: theme.title }]}>Reset Password</Text>
      <Text style={[styles.subtitle, { color: theme.subTitle }]}>Enter your email to receive reset link</Text>
      <TextInput style={[styles.input, { backgroundColor: theme.subBackground, color: theme.title, borderColor: theme.border }]} placeholder="Email" placeholderTextColor={theme.subTitle} value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" />
      <TouchableOpacity style={[styles.button, { backgroundColor: theme.accent }]} onPress={handleSubmit} disabled={loading}>
        <Text style={styles.buttonText}>{loading ? 'Sending...' : 'Send Reset Link'}</Text>
      </TouchableOpacity>
    </View>
    </Screen>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 24 },
  title: { fontSize: 22, fontWeight: 'bold', marginBottom: 8, marginTop: 40 },
  subtitle: { fontSize: 14, marginBottom: 24 },
  input: { height: 50, borderWidth: 1, borderRadius: 12, paddingHorizontal: 16, fontSize: 16, marginBottom: 16 },
  button: { height: 50, borderRadius: 12, justifyContent: 'center', alignItems: 'center' },
  buttonText: { color: '#FFFFFF', fontSize: 16, fontWeight: '600' },
})
