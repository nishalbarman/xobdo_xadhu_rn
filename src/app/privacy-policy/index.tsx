import React, { useEffect, useState } from 'react'
import { Text, StyleSheet, ScrollView, Linking, TouchableOpacity } from 'react-native'
import { useTheme } from '../../theme'
import { getItem } from '../../utils/storage'
import Screen from '../../components/Screen'

export default function PrivacyPolicyScreen() {
  const { theme } = useTheme()
  const [url, setUrl] = useState('')

  useEffect(() => {
    getItem<any>('app_settings').then(s => {
      if (s?.app_privacy_policy) setUrl(s.app_privacy_policy)
    })
  }, [])

  return (
    <Screen title="Privacy Policy">
    <ScrollView style={[styles.container, { backgroundColor: theme.background }]} contentContainerStyle={{ padding: 24 }}>
      <Text style={[styles.title, { color: theme.title }]}>Privacy Policy</Text>
      {url ? (
        <TouchableOpacity onPress={() => Linking.openURL(url)}>
          <Text style={[styles.link, { color: theme.accent }]}>Open Privacy Policy in Browser</Text>
        </TouchableOpacity>
      ) : (
        <Text style={[styles.placeholder, { color: theme.subTitle }]}>No privacy policy URL configured.</Text>
      )}
    </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  title: { fontSize: 22, fontWeight: 'bold', marginBottom: 16 },
  link: { fontSize: 16, fontWeight: '600', textDecorationLine: 'underline' },
  placeholder: { fontSize: 14 },
})
