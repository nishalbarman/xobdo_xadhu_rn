import Constants from 'expo-constants'
import { OneSignal } from 'react-native-onesignal'

export const ONESIGNAL_APP_ID =
  (Constants.expoConfig?.extra?.oneSignalAppId as string | undefined) ??
  'e5cc22ae-0df2-42dc-b208-01bce171ca14'

let initialized = false

export function initOneSignal() {
  if (initialized) return
  initialized = true
  try {
    OneSignal.initialize(ONESIGNAL_APP_ID)
  } catch (err) {
    console.warn('OneSignal init failed', err)
  }
}

export function setOneSignalUserId(userId: string | null) {
  try {
    if (userId) OneSignal.login(userId)
    else if (initialized) OneSignal.logout()
  } catch (err) {
    console.warn('OneSignal user id failed', err)
  }
}