import React, { useState } from 'react'
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert } from 'react-native'
import { useTheme } from '../../theme'
import { useAuth } from '../../context/AuthContext'
import { apiRequest } from '../../api/client'
import { METHODS } from '../../api/config'
import Screen from '../../components/Screen'

export default function ProfileEditScreen() {
  const { theme } = useTheme()
  const { user, updateUser } = useAuth()
  const [name, setName] = useState(user?.user_name || '')
  const [email, setEmail] = useState(user?.email || '')
  const [phone, setPhone] = useState(user?.phone || '')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)

  const handleUpdate = async () => {
    if (!name || !email) { Alert.alert('Error', 'Name and email are required'); return }
    setLoading(true)
    const res = await apiRequest(METHODS.PROFILE_EDIT, {
      user_id: user?.user_id || '0', name, email, password,
      phone,
    })
    setLoading(false)
    if (res.success) {
      await updateUser({ user_name: name, email, phone })
      Alert.alert('Success', 'Profile updated')
    } else Alert.alert('Error', res.message || 'Failed to update')
  }

  return (
    <Screen title="Edit Profile">
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <View style={styles.form}>
        <TextInput style={[styles.input, { backgroundColor: theme.subBackground, color: theme.title, borderColor: theme.border }]} placeholder="Name" placeholderTextColor={theme.subTitle} value={name} onChangeText={setName} />
        <TextInput style={[styles.input, { backgroundColor: theme.subBackground, color: theme.title, borderColor: theme.border }]} placeholder="Email" placeholderTextColor={theme.subTitle} value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" />
        <TextInput style={[styles.input, { backgroundColor: theme.subBackground, color: theme.title, borderColor: theme.border }]} placeholder="Phone" placeholderTextColor={theme.subTitle} value={phone} onChangeText={setPhone} keyboardType="phone-pad" />
        <TextInput style={[styles.input, { backgroundColor: theme.subBackground, color: theme.title, borderColor: theme.border }]} placeholder="New Password (leave blank to keep current)" placeholderTextColor={theme.subTitle} value={password} onChangeText={setPassword} secureTextEntry />
        <TouchableOpacity style={[styles.button, { backgroundColor: theme.accent }]} onPress={handleUpdate} disabled={loading}>
          <Text style={styles.buttonText}>{loading ? 'Saving...' : 'Save Changes'}</Text>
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
  button: { height: 50, borderRadius: 12, justifyContent: 'center', alignItems: 'center' },
  buttonText: { color: '#FFFFFF', fontSize: 16, fontWeight: '600' },
})