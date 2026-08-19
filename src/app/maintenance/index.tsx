import React from 'react'
import { View, Text, StyleSheet } from 'react-native'
import { useTheme } from '../../theme'

export default function MaintenanceScreen() {
  const { theme } = useTheme()
  return (
    <View style={[styles.container, { backgroundColor: theme.primary }]}>
      <Text style={styles.icon}>🛠</Text>
      <Text style={[styles.title, { color: theme.title }]}>Under Maintenance</Text>
      <Text style={[styles.text, { color: theme.subTitle }]}>
        The app is temporarily unavailable. Please check back soon.
      </Text>
    </View>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 32 },
  icon: { fontSize: 56, marginBottom: 16 },
  title: { fontSize: 22, fontWeight: 'bold', marginBottom: 8 },
  text: { fontSize: 14, textAlign: 'center', lineHeight: 20 },
})