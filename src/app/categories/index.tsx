import React, { useEffect, useState } from 'react'
import { View, FlatList, StyleSheet } from 'react-native'
import { useTheme } from '../../theme'
import { apiRequest } from '../../api/client'
import { METHODS } from '../../api/config'
import { Category } from '../../utils/constants'
import CategoryCard from '../../components/CategoryCard'
import LoadingIndicator from '../../components/LoadingIndicator'
import { useRouter } from 'expo-router'
import Screen from '../../components/Screen'

export default function CategoryListScreen() {
  const router = useRouter()
  const { theme } = useTheme()
  const [categories, setCategories] = useState<Category[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    apiRequest(METHODS.CATS).then(res => {
      if (res.success) setCategories(res.data as Category[])
      setLoading(false)
    })
  }, [])

  if (loading) return <LoadingIndicator />

  return (
    <Screen title="Categories">
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <FlatList
        data={categories}
        numColumns={3}
        columnWrapperStyle={{ paddingHorizontal: 16, justifyContent: 'space-between' }}
        contentContainerStyle={{ paddingVertical: 16, gap: 16 }}
        keyExtractor={item => item.id.toString()}
        renderItem={({ item }) => (
          <CategoryCard category={item} onPress={() => router.push({ pathname: '/song-list', params: { type: 'category', id: String(item.id), title: item.category_name } })} />
        )}
      />
    </View>
    </Screen>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1 },
})
