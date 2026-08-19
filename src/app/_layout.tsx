import React, { useEffect } from 'react'
import { View, StyleSheet, StatusBar } from 'react-native'
import { Stack } from 'expo-router'
import { usePathname, router } from 'expo-router'
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context'
import { GestureHandlerRootView } from 'react-native-gesture-handler'
import { ThemeProvider, useTheme } from '../theme'
import { AuthProvider, useAuth } from '../context/AuthContext'
import { FavoritesProvider } from '../context/FavoritesContext'
import { PlayerProvider } from '../context/PlayerContext'
import { DownloadsProvider } from '../context/DownloadsContext'
import { PlaylistsProvider } from '../context/PlaylistsContext'
import { initOneSignal, setOneSignalUserId } from '../utils/notifications'
import MiniPlayer from '../components/MiniPlayer'
import { usePlayer } from '../context/PlayerContext'

initOneSignal()

function GlobalPlayer() {
  const { currentSong } = usePlayer()
  const insets = useSafeAreaInsets()
  const pathname = usePathname()

  if (!currentSong || ['/splash', '/now-playing', '/maintenance', '/update'].includes(pathname)) {
    return null
  }
  const isTab = pathname === '/' || pathname === '/search' || pathname === '/profile'
  return (
    <View
      style={[
        styles.playerOverlay,
        { bottom: isTab ? 50 : 0, paddingBottom: isTab ? insets.bottom : insets.bottom, },
      ]}
    >
      <MiniPlayer onPress={() => router.push('/now-playing')} />
    </View>
  )
}

function AppContent() {
  const { theme } = useTheme()
  const { loadUser, user } = useAuth()

  useEffect(() => {
    loadUser()
  }, [loadUser])

  useEffect(() => {
    setOneSignalUserId(user?.user_id || null)
  }, [user])

  return (
    <>
      <StatusBar barStyle={theme.statusBar === 'dark' ? 'dark-content' : 'light-content'} backgroundColor={theme.primary} />
      <View style={styles.root}>
        <Stack
          initialRouteName="splash/index"
          screenOptions={{
            headerShown: false,
            contentStyle: { backgroundColor: theme.background },
          }}
        >
          <Stack.Screen name="splash/index" options={{ headerShown: false }} />
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          <Stack.Screen name="now-playing/index" options={{ title: 'Now Playing' }} />
          <Stack.Screen name="login/index" options={{ title: 'Sign In' }} />
          <Stack.Screen name="register/index" options={{ title: 'Sign Up' }} />
          <Stack.Screen name="forgot-password/index" options={{ title: 'Reset Password' }} />
          <Stack.Screen name="profile-edit/index" options={{ title: 'Edit Profile' }} />
          <Stack.Screen name="settings/index" options={{ title: 'Settings' }} />
          <Stack.Screen name="favorites/index" options={{ title: 'Favorites' }} />
          <Stack.Screen name="downloads/index" options={{ title: 'Downloads' }} />
          <Stack.Screen name="about/index" options={{ title: 'About' }} />
          <Stack.Screen name="privacy-policy/index" options={{ title: 'Privacy Policy' }} />
          <Stack.Screen name="report/index" options={{ title: 'Report Issue' }} />
          <Stack.Screen name="suggestion/index" options={{ title: 'Suggest a Story' }} />
          <Stack.Screen name="song-list/index" options={{ title: '' }} />
          <Stack.Screen name="categories/index" options={{ title: 'Categories' }} />
          <Stack.Screen name="collections/index" options={{ title: 'Collections' }} />
          <Stack.Screen name="authors/index" options={{ title: 'Authors' }} />
          <Stack.Screen name="playlists/index" options={{ title: 'Playlists' }} />
          <Stack.Screen name="my-playlists/index" options={{ title: 'My Playlists' }} />
          <Stack.Screen name="recents/index" options={{ title: 'Recently Played' }} />
          <Stack.Screen name="news/index" options={{ title: 'News' }} />
          <Stack.Screen name="videos/index" options={{ title: 'Videos' }} />
          <Stack.Screen name="maintenance/index" options={{ headerShown: false }} />
          <Stack.Screen name="update/index" options={{ headerShown: false }} />
        </Stack>
        <GlobalPlayer />
      </View>
    </>
  )
}

export default function RootLayout() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <ThemeProvider>
          <AuthProvider>
            <PlayerProvider>
              <DownloadsProvider>
                <PlaylistsProvider>
                  <FavoritesProvider>
                    <AppContent />
                  </FavoritesProvider>
                </PlaylistsProvider>
              </DownloadsProvider>
            </PlayerProvider>
          </AuthProvider>
        </ThemeProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  )
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  playerOverlay: {
    position: 'absolute',
    left: 0,
    right: 0,
    zIndex: 50,
  },
})