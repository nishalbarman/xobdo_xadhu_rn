import React from 'react'
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native'
import { useTheme, ThemeName } from '../../theme'
import Screen from '../../components/Screen'

const THEMES: { label: string; value: ThemeName; idx: number }[] = [
  { label: 'Light', value: 'light', idx: 0 },
  { label: 'Dark', value: 'dark', idx: 1 },
  { label: 'Grey', value: 'grey', idx: 2 },
  { label: 'Blue', value: 'blue', idx: 3 },
]

export default function SettingsScreen() {
  const { theme, themeName, setThemeIndex } = useTheme()

  return (
    <Screen title="Settings">
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: theme.title }]}>Theme</Text>
        <View style={styles.themeRow}>
          {THEMES.map(t => (
            <TouchableOpacity
              key={t.value}
              style={[
                styles.themeBtn,
                { backgroundColor: theme.subBackground, borderColor: themeName === t.value ? theme.accent : theme.border },
              ]}
              onPress={() => setThemeIndex(t.idx)}
            >
              <View style={[styles.colorPreview, { backgroundColor: t.value === 'light' ? '#FFF' : t.value === 'dark' ? '#1A1A2E' : t.value === 'grey' ? '#555' : '#0D47A1' }]} />
              <Text style={[styles.themeLabel, { color: theme.title }]}>{t.label}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>
    </View>
    </Screen>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  section: { padding: 16, marginTop: 8 },
  sectionTitle: { fontSize: 16, fontWeight: 'bold', marginBottom: 16 },
  themeRow: { flexDirection: 'row', gap: 12 },
  themeBtn: { flex: 1, alignItems: 'center', padding: 12, borderRadius: 12, borderWidth: 2 },
  colorPreview: { width: 32, height: 32, borderRadius: 16, marginBottom: 8, borderWidth: 1, borderColor: '#DDD' },
  themeLabel: { fontSize: 13, fontWeight: '500' },
})
