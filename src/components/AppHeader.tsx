import React from 'react'
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { router } from 'expo-router'
import Icon from './Icon'
import { useTheme } from '../theme'

interface Props {
  title?: string
  showBack?: boolean
  right?: React.ReactNode
}

export default function AppHeader({ title, showBack, right }: Props) {
  const { theme } = useTheme()
  const insets = useSafeAreaInsets()

  const canGoBack = showBack === undefined ? router.canGoBack() : showBack

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: theme.primary,
          paddingTop: insets.top,
          height: insets.top + 54,
          borderBottomColor: theme.border,
          paddingHorizontal: 11,
        },
      ]}
    >
      <View style={styles.row}>
        <View style={styles.side}>
          {canGoBack ? (
            <TouchableOpacity
              onPress={() => router.back()}
              activeOpacity={0.7}
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            >
              <View
                style={[
                  styles.backChip,
                  { backgroundColor: theme.title + '14' },
                ]}
              >
                <Icon
                  name="arrow-back"
                  size={20}
                  color={theme.title}
                />
              </View>
            </TouchableOpacity>
          ) : null}
        </View>
        <Text style={[styles.title, { color: theme.title }]} numberOfLines={1}>
          {title}
        </Text>
        <View style={[styles.side, styles.rightSide]}>{right}</View>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    justifyContent: 'center',
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  row: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
  },
  side: {
    width: 40,
    alignItems: 'flex-start',
  },
  rightSide: {
    alignItems: 'flex-end',
  },
  title: {
    flex: 1,
    fontSize: 19,
    fontWeight: '700',
    textAlign: 'center',
  },
  backChip: {
    width: 35,
    height: 35,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
 
})