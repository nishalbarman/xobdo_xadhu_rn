import AsyncStorage from '@react-native-async-storage/async-storage'

const KEYS = {
  TOKEN: '@token',
  USER: '@user',
  THEME: '@theme',
  FAVORITES: '@favorites',
  RECENT: '@recent',
  SETTINGS: '@settings',
  DOWNLOADS: '@downloads',
  PLAYLISTS: '@playlists',
}

export async function getItem<T>(key: string): Promise<T | null> {
  try {
    const val = await AsyncStorage.getItem(key)
    return val ? JSON.parse(val) : null
  } catch { return null }
}

export async function setItem(key: string, value: any) {
  try { await AsyncStorage.setItem(key, JSON.stringify(value)) } catch {}
}

export async function removeItem(key: string) {
  try { await AsyncStorage.removeItem(key) } catch {}
}

export { KEYS }
