import React, { useEffect, useState } from 'react'
import { View, Text, StyleSheet, ScrollView } from 'react-native'
import { useTheme } from '../../theme'
import { getItem } from '../../utils/storage'
import Screen from '../../components/Screen'

export default function AboutScreen() {
  const { theme } = useTheme()
  const [settings, setSettings] = useState<any>(null)

  useEffect(() => {
    getItem('app_settings').then(setSettings)
  }, [])

  return (
    <Screen title="About">
    <ScrollView style={[styles.container, { backgroundColor: theme.background }]} contentContainerStyle={{ alignItems: 'center', padding: 24 }}>
      <View style={[styles.logo, { backgroundColor: theme.accent }]}>
        <Text style={styles.logoText}>X</Text>
      </View>
      <Text style={[styles.appName, { color: theme.title }]}>{settings?.app_name || 'Xobdo'}</Text>
      <Text style={[styles.version, { color: theme.subTitle }]}>Version {settings?.app_version || '1.0'}</Text>
      <Text style={[styles.desc, { color: theme.text }]}>{settings?.app_description || 'Assamese Stories & Audiobooks'}</Text>
      <View style={[styles.divider, { backgroundColor: theme.border }]} />
      <View style={styles.info}>
        <InfoRow label="Author" value={settings?.app_author} theme={theme} />
        <InfoRow label="Contact" value={settings?.app_contact} theme={theme} />
        <InfoRow label="Email" value={settings?.app_email} theme={theme} />
        <InfoRow label="Website" value={settings?.app_website} theme={theme} />
        <InfoRow label="Developed By" value={settings?.app_developed_by} theme={theme} />
      </View>
    </ScrollView>
    </Screen>
  )
}

function InfoRow({ label, value, theme }: { label: string; value?: string; theme: any }) {
  if (!value) return null
  return (
    <View style={infoStyles.row}>
      <Text style={[infoStyles.label, { color: theme.subTitle }]}>{label}: </Text>
      <Text style={[infoStyles.value, { color: theme.title }]}>{value}</Text>
    </View>
  )
}

const infoStyles = StyleSheet.create({
  row: { flexDirection: 'row', marginBottom: 8 },
  label: { fontSize: 14, fontWeight: '600', width: 100 },
  value: { fontSize: 14, flex: 1 },
})

const styles = StyleSheet.create({
  container: { flex: 1 },
  logo: { width: 80, height: 80, borderRadius: 20, justifyContent: 'center', alignItems: 'center', marginBottom: 16, marginTop: 20 },
  logoText: { fontSize: 36, color: '#FFFFFF', fontWeight: 'bold' },
  appName: { fontSize: 22, fontWeight: 'bold', marginBottom: 4 },
  version: { fontSize: 14, marginBottom: 16 },
  desc: { fontSize: 14, textAlign: 'center', marginBottom: 16, lineHeight: 22 },
  divider: { height: 1, width: '100%', marginBottom: 16 },
  info: { width: '100%' },
})
