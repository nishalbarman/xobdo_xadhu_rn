import React from 'react'
import MaterialIcons from '@expo/vector-icons/MaterialIcons'
import { StyleProp, TextStyle } from 'react-native'

interface Props {
  name: React.ComponentProps<typeof MaterialIcons>['name']
  size?: number
  color?: string
  style?: StyleProp<TextStyle>
}

export default function Icon({ name, size = 22, color, style }: Props) {
  return <MaterialIcons name={name} size={size} color={color} style={style} />
}