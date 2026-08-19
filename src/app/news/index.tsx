import React, { useEffect, useState } from 'react'
import { View, Text, FlatList, TouchableOpacity, StyleSheet, Linking } from 'react-native'
import { useTheme } from '../../theme'
import { apiRequest } from '../../api/client'
import { METHODS } from '../../api/config'
import { NewsItem } from '../../utils/constants'
import LoadingIndicator from '../../components/LoadingIndicator'
import ErrorView from '../../components/ErrorView'
import Screen from '../../components/Screen'

export default function NewsScreen() {
  const { theme } = useTheme()
  const [news, setNews] = useState<NewsItem[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    apiRequest(METHODS.NEWS, { page: '1' }).then(res => {
      if (res.success) setNews(res.data as NewsItem[])
      else setError(res.message || 'Failed to load')
      setLoading(false)
    })
  }, [])

  if (loading) return <LoadingIndicator />
  if (error) return <ErrorView message={error} />

  return (
    <Screen title="News">
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <FlatList
        data={news}
        keyExtractor={item => item.id.toString()}
        contentContainerStyle={{ paddingVertical: 8 }}
        ListEmptyComponent={<ErrorView message="No news yet" />}
        renderItem={({ item }) => (
          <TouchableOpacity style={[styles.row, { backgroundColor: theme.card, borderBottomColor: theme.border }]}
            onPress={() => item.url ? Linking.openURL(item.url) : null}>
            <Text style={styles.bullet}>📰</Text>
            <Text style={[styles.title, { color: theme.title }]} numberOfLines={2}>{item.title}</Text>
          </TouchableOpacity>
        )}
      />
    </View>
    </Screen>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  row: { flexDirection: 'row', alignItems: 'center', padding: 14, marginHorizontal: 12, marginVertical: 4, borderRadius: 12 },
  bullet: { fontSize: 20, marginRight: 12 },
  title: { flex: 1, fontSize: 14, lineHeight: 20 },
})