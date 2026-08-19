import React, { useState } from 'react'
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert } from 'react-native'
import { useTheme } from '../../theme'
import { useAuth } from '../../context/AuthContext'
import { useRouter } from 'expo-router'
import Screen from '../../components/Screen'

export default function LoginScreen() {
  const router = useRouter()
  const { theme } = useTheme()
  const { login } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)

  const handleLogin = async () => {
    if (!email || !password) { Alert.alert('Error', 'Please fill all fields'); return }
    setLoading(true)
    const err = await login(email, password)
    setLoading(false)
    if (err) Alert.alert('Error', err)
    else {
      Alert.alert('Success', 'Signed in successfully')
      router.back()
    }
  }

  return (
    <Screen title="Sign In">
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <View style={styles.header}>
        <View style={[styles.logo, { backgroundColor: theme.accent }]}>
          <Text style={styles.logoText}>X</Text>
        </View>
        <Text style={[styles.title, { color: theme.title }]}>Welcome Back</Text>
        <Text style={[styles.subtitle, { color: theme.subTitle }]}>Sign in to continue</Text>
      </View>

      <View style={styles.form}>
        <TextInput
          style={[styles.input, { backgroundColor: theme.subBackground, color: theme.title, borderColor: theme.border }]}
          placeholder="Email"
          placeholderTextColor={theme.subTitle}
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
        />
        <TextInput
          style={[styles.input, { backgroundColor: theme.subBackground, color: theme.title, borderColor: theme.border }]}
          placeholder="Password"
          placeholderTextColor={theme.subTitle}
          value={password}
          onChangeText={setPassword}
          secureTextEntry
        />
        <TouchableOpacity style={[styles.button, { backgroundColor: theme.accent }]} onPress={handleLogin} disabled={loading}>
          <Text style={styles.buttonText}>{loading ? 'Signing in...' : 'Sign In'}</Text>
        </TouchableOpacity>

        <TouchableOpacity onPress={() => router.push('/forgot-password')}>
          <Text style={[styles.link, { color: theme.accent }]}>Forgot Password?</Text>
        </TouchableOpacity>

        <View style={styles.footer}>
          <Text style={[styles.footerText, { color: theme.subTitle }]}>Don't have an account? </Text>
          <TouchableOpacity onPress={() => router.push('/register')}>
            <Text style={[styles.link, { color: theme.accent }]}>Sign Up</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
    </Screen>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { alignItems: 'center', paddingTop: 60, paddingBottom: 40 },
  logo: { width: 80, height: 80, borderRadius: 20, justifyContent: 'center', alignItems: 'center', marginBottom: 20, elevation: 4 },
  logoText: { fontSize: 36, color: '#FFFFFF', fontWeight: 'bold' },
  title: { fontSize: 24, fontWeight: 'bold', marginBottom: 8 },
  subtitle: { fontSize: 14 },
  form: { paddingHorizontal: 24 },
  input: { height: 50, borderWidth: 1, borderRadius: 12, paddingHorizontal: 16, fontSize: 16, marginBottom: 16 },
  button: { height: 50, borderRadius: 12, justifyContent: 'center', alignItems: 'center', marginBottom: 16 },
  buttonText: { color: '#FFFFFF', fontSize: 16, fontWeight: '600' },
  link: { fontSize: 14, fontWeight: '600', textAlign: 'center', marginBottom: 16 },
  footer: { flexDirection: 'row', justifyContent: 'center', marginTop: 24 },
  footerText: { fontSize: 14 },
})
