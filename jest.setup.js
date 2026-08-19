const asyncStorageStore = {}
jest.mock('@react-native-async-storage/async-storage', () => ({
  __esModule: true,
  default: {
    getItem: jest.fn(async (key) => (key in asyncStorageStore ? asyncStorageStore[key] : null)),
    setItem: jest.fn(async (key, value) => { asyncStorageStore[key] = String(value) }),
    removeItem: jest.fn(async (key) => { delete asyncStorageStore[key] }),
    clear: jest.fn(async () => { Object.keys(asyncStorageStore).forEach(k => delete asyncStorageStore[k]) }),
  },
}))

jest.mock('expo-audio', () => {
  const noop = jest.fn()
  return {
    __esModule: true,
    useAudioPlayer: () => ({
      play: noop,
      pause: noop,
      replace: noop,
      seekTo: noop,
      setActiveForLockScreen: noop,
      updateLockScreenMetadata: noop,
    }),
    useAudioPlayerStatus: () => ({
      currentTime: 0,
      duration: 0,
      playing: false,
      didJustFinish: false,
      isLoaded: false,
    }),
    setAudioModeAsync: noop,
    requestNotificationPermissionsAsync: noop,
  }
})

jest.mock('react-native-onesignal', () => ({
  OneSignal: {
    initialize: jest.fn(),
    login: jest.fn(),
    logout: jest.fn(),
  },
}))

jest.mock('expo-file-system/legacy', () => ({
  documentDirectory: '/mock/documents/',
  makeDirectoryAsync: jest.fn().mockResolvedValue(undefined),
  deleteAsync: jest.fn().mockResolvedValue(undefined),
  getInfoAsync: jest.fn().mockResolvedValue({ exists: true, size: 1024 }),
  createDownloadResumable: jest.fn(() => ({
    downloadAsync: jest.fn().mockResolvedValue({ status: 200 }),
  })),
}))

jest.mock('react-native-share', () => ({
  __esModule: true,
  default: { open: jest.fn().mockResolvedValue(undefined) },
}))