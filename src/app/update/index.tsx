import React from 'react'
import { View, Text, TouchableOpacity, StyleSheet, Linking } from 'react-native'
import Icon from '../../components/Icon'
import { useTheme } from '../../theme'
import { initOneSignal } from '../../utils/notifications'
import { useLocalSearchParams, router } from 'expo-router'

export default function UpdateScreen() {
  
  const { theme } = useTheme()
  const raw = useLocalSearchParams<{ settings?: string }>().settings
  const settings = typeof raw === 'string' ? JSON.parse(raw) : (raw || {})

  const dismiss = () => {
    initOneSignal()
    router.replace('/')
  }

  return (
    <View style={[styles.container, { backgroundColor: theme.primary }]}>
      <Icon name="system-update" size={56} color={theme.accent} style={styles.icon} />
      <Text style={[styles.title, { color: theme.title }]}>Update Available</Text>
      <Text style={[styles.version, { color: theme.subTitle }]}>New version: {settings.version_name || 'latest'}</Text>
      <Text style={[styles.text, { color: theme.subTitle }]}>{settings.description || 'A new version of Xobdo is available. Update to enjoy the latest features.'}</Text>
      {settings.url ? (
        <TouchableOpacity style={[styles.button, { backgroundColor: theme.accent }]} onPress={() => Linking.openURL(settings.url)}>
          <Text style={styles.buttonText}>Update Now</Text>
        </TouchableOpacity>
      ) : null}
      <TouchableOpacity style={[styles.laterButton, { borderColor: theme.border }]} onPress={dismiss}>
        <Text style={[styles.laterText, { color: theme.subTitle }]}>Maybe Later</Text>
      </TouchableOpacity>
    </View>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 32 },
  icon: { marginBottom: 16 },
  title: { fontSize: 22, fontWeight: 'bold', marginBottom: 8 },
  version: { fontSize: 15, marginBottom: 12 },
  text: { fontSize: 14, textAlign: 'center', lineHeight: 20, marginBottom: 24 },
  button: { paddingHorizontal: 32, paddingVertical: 14, borderRadius: 24 },
  buttonText: { color: '#FFFFFF', fontSize: 16, fontWeight: '600' },
  laterButton: { marginTop: 16, paddingHorizontal: 24, paddingVertical: 10, borderRadius: 24, borderWidth: 1 },
  laterText: { fontSize: 14, fontWeight: '600' },
})