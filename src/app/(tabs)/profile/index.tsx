import React from 'react'
import { View, Text, TouchableOpacity, StyleSheet, ScrollView } from 'react-native'
import Icon from '../../../components/Icon'
import { useTheme } from '../../../theme'
import { useAuth } from '../../../context/AuthContext'
import { useRouter } from 'expo-router'
import Screen from '../../../components/Screen'

export default function ProfileScreen() {
  const router = useRouter()
  const { theme } = useTheme()
  const { user, logout } = useAuth()

  const items: { label: string; screen: string; icon: React.ComponentProps<typeof Icon>['name'] }[] = [
    { label: 'Edit Profile', screen: '/profile-edit', icon: 'edit' },
    { label: 'My Playlists', screen: '/my-playlists', icon: 'folder' },
    { label: 'Recently Played', screen: '/recents', icon: 'history' },
    { label: 'My Favorites', screen: '/favorites', icon: 'favorite' },
    { label: 'Downloads', screen: '/downloads', icon: 'download' },
    { label: 'News', screen: '/news', icon: 'article' },
    { label: 'Videos', screen: '/videos', icon: 'movie' },
    { label: 'Suggest a Story', screen: '/suggestion', icon: 'lightbulb-outline' },
    { label: 'Report an Issue', screen: '/report', icon: 'flag' },
    { label: 'Settings', screen: '/settings', icon: 'settings' },
    { label: 'About', screen: '/about', icon: 'info-outline' },
    { label: 'Privacy Policy', screen: '/privacy-policy', icon: 'lock-outline' },
  ]

  return (
    <Screen title="Profile" showBack={false}>
    <ScrollView style={[styles.container, { backgroundColor: theme.background }]}>
      {/* Profile Header */}
      <View style={[styles.header, { backgroundColor: theme.primary }]}>
        <View style={[styles.avatar, { backgroundColor: theme.accent }]}>
          <Text style={styles.avatarText}>{(user?.user_name || 'U')[0].toUpperCase()}</Text>
        </View>
        <Text style={[styles.name, { color: theme.title }]}>{user?.user_name || 'Guest'}</Text>
        <Text style={[styles.email, { color: theme.subTitle }]}>{user?.email || 'Not signed in'}</Text>
        {!user && (
          <TouchableOpacity style={[styles.loginBtn, { backgroundColor: theme.accent }]} onPress={() => router.push('/login')}>
            <Text style={styles.loginBtnText}>Sign In</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Menu Items */}
      <View style={styles.menu}>
        {items.map((item, idx) => (
          <TouchableOpacity key={idx} style={[styles.menuItem, { borderBottomColor: theme.border }]}
            onPress={() => router.push(item.screen)}>
            <Icon name={item.icon} size={20} color={theme.title} style={styles.menuIcon} />
            <Text style={[styles.menuLabel, { color: theme.title }]}>{item.label}</Text>
            <Icon name="chevron-right" size={22} color={theme.subTitle} />
          </TouchableOpacity>
        ))}
      </View>

      {user && (
        <TouchableOpacity style={[styles.logoutBtn, { borderColor: theme.border }]} onPress={logout}>
          <Text style={[styles.logoutText, { color: theme.accent }]}>Sign Out</Text>
        </TouchableOpacity>
      )}
    </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { alignItems: 'center', paddingVertical: 40 },
  avatar: { width: 80, height: 80, borderRadius: 40, justifyContent: 'center', alignItems: 'center', marginBottom: 12 },
  avatarText: { fontSize: 32, color: '#FFFFFF', fontWeight: 'bold' },
  name: { fontSize: 20, fontWeight: 'bold', marginBottom: 4 },
  email: { fontSize: 14, marginBottom: 16 },
  loginBtn: { paddingHorizontal: 24, paddingVertical: 10, borderRadius: 20 },
  loginBtnText: { color: '#FFFFFF', fontSize: 14, fontWeight: '600' },
  menu: { marginTop: 8, marginHorizontal: 16 },
  menuItem: { flexDirection: 'row', alignItems: 'center', paddingVertical: 16, borderBottomWidth: 0.5 },
  menuIcon: { width: 36 },
  menuLabel: { flex: 1, fontSize: 15 },
  logoutBtn: { marginHorizontal: 16, marginTop: 24, marginBottom: 40, borderWidth: 1, borderRadius: 12, paddingVertical: 14, alignItems: 'center' },
  logoutText: { fontSize: 16, fontWeight: '600' },
})
