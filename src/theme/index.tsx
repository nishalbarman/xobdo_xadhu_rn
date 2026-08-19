import React, { createContext, useContext, useState, useMemo, useCallback, ReactNode, useEffect } from 'react'
import { Themes, ThemeColors, ThemeName, ThemeNames } from './colors'

export type { ThemeName }
import { getItem, setItem, KEYS } from '../utils/storage'

interface ThemeContextType {
  theme: ThemeColors
  themeName: ThemeName
  themeIndex: number
  isDark: boolean
  setThemeIndex: (idx: number) => void
}

const ThemeContext = createContext<ThemeContextType>({
  theme: Themes.light,
  themeName: 'light',
  themeIndex: 0,
  isDark: false,
  setThemeIndex: () => {},
})

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [themeIndex, setThemeIndexState] = useState(0)

  useEffect(() => {
    getItem<number>(KEYS.THEME).then(idx => {
      if (idx !== null && idx >= 0 && idx <= 3) setThemeIndexState(idx)
    })
  }, [])

  const setThemeIndex = useCallback((idx: number) => {
    setThemeIndexState(idx)
    setItem(KEYS.THEME, idx)
  }, [])

  const themeName = ThemeNames[themeIndex] || 'light'
  const theme = Themes[themeName]
  const isDark = themeIndex !== 0

  const value = useMemo(() => ({
    theme, themeName, themeIndex, isDark, setThemeIndex,
  }), [theme, themeName, themeIndex, isDark, setThemeIndex])

  return (
    <ThemeContext.Provider value={value}>
      {children}
    </ThemeContext.Provider>
  )
}

export function useTheme() {
  return useContext(ThemeContext)
}