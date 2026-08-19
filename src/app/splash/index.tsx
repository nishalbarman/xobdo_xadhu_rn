import React, { useEffect, useState } from 'react'
import { View, Text, StyleSheet, Animated } from 'react-native'
import { useTheme } from '../../theme'
import { apiRequest } from '../../api/client'
import { METHODS } from '../../api/config'
import { setItem } from '../../utils/storage'
import { initOneSignal } from '../../utils/notifications'
import { useRouter } from 'expo-router'

export default function SplashScreen() {
  const router = useRouter()
  const { theme } = useTheme()
  const [fadeAnim] = useState(new Animated.Value(0))

  useEffect(() => {
    Animated.timing(fadeAnim, { toValue: 1, duration: 800, useNativeDriver: true }).start()
    const initialize = async () => {
      let settings: any = null
      try {
        const res = await apiRequest(METHODS.APP_DETAILS)
        if (res.success && res.data.length > 0) {
          settings = res.data[0]
          await setItem('app_settings', settings)
        }
      } catch {}
      if (settings?.isAppMaintenance) {
        router.replace('/maintenance')
        return
      }
      if (settings?.isUpdate) {
        router.replace({ pathname: '/update', params: { settings: JSON.stringify(settings) } })
        return
      }
      initOneSignal()
      setTimeout(() => {
        router.replace('/')
      }, 1500)
    }
    initialize()
  }, [fadeAnim, router])

  return (
    <View style={[styles.container, { backgroundColor: theme.primary }]}>
      <Animated.View style={[styles.content, { opacity: fadeAnim }]}>
        <View style={[styles.logoContainer, { backgroundColor: theme.accent }]}>
          <Text style={styles.logoText}>X</Text>
        </View>
        <Text style={[styles.appName, { color: theme.title }]}>Xobdo</Text>
        <Text style={[styles.tagline, { color: theme.subTitle }]}>Assamese Stories & Audiobooks</Text>
      </Animated.View>
    </View>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  content: { alignItems: 'center' },
  logoContainer: { width: 100, height: 100, borderRadius: 24, justifyContent: 'center', alignItems: 'center', marginBottom: 20, elevation: 8, shadowColor: '#000', shadowOpacity: 0.3, shadowRadius: 12, shadowOffset: { width: 0, height: 4 } },
  logoText: { fontSize: 48, color: '#FFFFFF', fontWeight: 'bold' },
  appName: { fontSize: 28, fontWeight: 'bold', marginBottom: 8 },
  tagline: { fontSize: 14 },
})