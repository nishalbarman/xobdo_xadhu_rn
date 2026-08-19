export interface ThemeColors {
  primary: string
  primaryDark: string
  accent: string
  accent_50: string
  background: string
  backgroundTint: string
  subBackground: string
  title: string
  subTitle: string
  border: string
  card: string
  text: string
  textSecondary: string
  statusBar: 'light' | 'dark'
  tabBar: string
  tabBarInactive: string
}

export type ThemeName = 'light' | 'dark' | 'grey' | 'blue'

export const Themes: Record<ThemeName, ThemeColors> = {
  light: {
    primary: '#FFFFFF',
    primaryDark: '#FFFFFF',
    accent: '#E91E63',
    accent_50: '#FCE4EC',
    background: '#FFFFFF',
    backgroundTint: '#1A1A2E',
    subBackground: '#F5F5F5',
    title: '#212121',
    subTitle: '#757575',
    border: '#E0E0E0',
    card: '#FFFFFF',
    text: '#212121',
    textSecondary: '#757575',
    statusBar: 'dark',
    tabBar: '#FFFFFF',
    tabBarInactive: '#9E9E9E',
  },
  dark: {
    primary: '#1A1A2E',
    primaryDark: '#1A1A2E',
    accent: '#E91E63',
    accent_50: '#4A1535',
    background: '#1A1A2E',
    backgroundTint: '#FFFFFF',
    subBackground: '#16213E',
    title: '#FFFFFF',
    subTitle: '#B0B0B0',
    border: '#2A2A4A',
    card: '#16213E',
    text: '#FFFFFF',
    textSecondary: '#B0B0B0',
    statusBar: 'light',
    tabBar: '#16213E',
    tabBarInactive: '#6B6B8D',
  },
  grey: {
    primary: '#2C2C2C',
    primaryDark: '#2C2C2C',
    accent: '#FF9800',
    accent_50: '#4A3520',
    background: '#2C2C2C',
    backgroundTint: '#FFFFFF',
    subBackground: '#3A3A3A',
    title: '#FFFFFF',
    subTitle: '#BDBDBD',
    border: '#444444',
    card: '#3A3A3A',
    text: '#FFFFFF',
    textSecondary: '#BDBDBD',
    statusBar: 'light',
    tabBar: '#3A3A3A',
    tabBarInactive: '#777777',
  },
  blue: {
    primary: '#0D47A1',
    primaryDark: '#0D47A1',
    accent: '#00BCD4',
    accent_50: '#003546',
    background: '#0D47A1',
    backgroundTint: '#FFFFFF',
    subBackground: '#1565C0',
    title: '#FFFFFF',
    subTitle: '#B3D4FC',
    border: '#1E6ED6',
    card: '#1565C0',
    text: '#FFFFFF',
    textSecondary: '#B3D4FC',
    statusBar: 'light',
    tabBar: '#1565C0',
    tabBarInactive: '#8BB8F0',
  },
}

export const ThemeNames: Record<string, ThemeName> = {
  '0': 'light',
  '1': 'dark',
  '2': 'grey',
  '3': 'blue',
}
