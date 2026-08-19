import React from 'react'
import { View } from 'react-native'
import AppHeader from './AppHeader'

interface Props {
  title?: string
  showBack?: boolean
  right?: React.ReactNode
  children: React.ReactNode
}

export default function Screen({ title, showBack, right, children }: Props) {
  return (
    <View style={{ flex: 1 }}>
      <AppHeader title={title} showBack={showBack} right={right} />
      {children}
    </View>
  )
}