import React, { useState } from 'react'
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert, ScrollView } from 'react-native'
import { useTheme } from '../../theme'
import { useAuth } from '../../context/AuthContext'
import { useRouter } from 'expo-router'
import Screen from '../../components/Screen'

export default function RegisterScreen() {
  const router = useRouter()
  const { theme } = useTheme()
  const { register } = useAuth()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [phone, setPhone] = useState('')
  const [loading, setLoading] = useState(false)

  const handleRegister = async () => {
    if (!name || !email || !password) { Alert.alert('Error', 'Please fill all required fields'); return }
    setLoading(true)
    const err = await register(name, email, password, phone)
    setLoading(false)
    if (err) Alert.alert('Error', err)
    else {
      Alert.alert('Success', 'Account created')
      router.back()
    }
  }

  return (
    <Screen title="Sign Up">
    <ScrollView style={[styles.container, { backgroundColor: theme.background }]} contentContainerStyle={{ paddingBottom: 40 }}>
      <View style={styles.header}>
        <Text style={[styles.title, { color: theme.title }]}>Create Account</Text>
        <Text style={[styles.subtitle, { color: theme.subTitle }]}>Join us today</Text>
      </View>

      <View style={styles.form}>
        <TextInput style={[styles.input, { backgroundColor: theme.subBackground, color: theme.title, borderColor: theme.border }]} placeholder="Full Name" placeholderTextColor={theme.subTitle} value={name} onChangeText={setName} />
        <TextInput style={[styles.input, { backgroundColor: theme.subBackground, color: theme.title, borderColor: theme.border }]} placeholder="Email" placeholderTextColor={theme.subTitle} value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" />
        <TextInput style={[styles.input, { backgroundColor: theme.subBackground, color: theme.title, borderColor: theme.border }]} placeholder="Password" placeholderTextColor={theme.subTitle} value={password} onChangeText={setPassword} secureTextEntry />
        <TextInput style={[styles.input, { backgroundColor: theme.subBackground, color: theme.title, borderColor: theme.border }]} placeholder="Phone (optional)" placeholderTextColor={theme.subTitle} value={phone} onChangeText={setPhone} keyboardType="phone-pad" />
        <TouchableOpacity style={[styles.button, { backgroundColor: theme.accent }]} onPress={handleRegister} disabled={loading}>
          <Text style={styles.buttonText}>{loading ? 'Creating...' : 'Create Account'}</Text>
        </TouchableOpacity>

        <View style={styles.footer}>
          <Text style={[styles.footerText, { color: theme.subTitle }]}>Already have an account? </Text>
          <TouchableOpacity onPress={() => router.back()}>
            <Text style={[styles.link, { color: theme.accent }]}>Sign In</Text>
          </TouchableOpacity>
        </View>
      </View>
    </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { alignItems: 'center', paddingTop: 40, paddingBottom: 30 },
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
