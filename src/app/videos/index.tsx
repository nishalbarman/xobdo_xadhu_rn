import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  Image,
  Linking,
} from 'react-native';
import { useTheme } from '../../theme';
import { apiRequest } from '../../api/client';
import { METHODS } from '../../api/config';
import { Video } from '../../utils/constants';
import { formatCount } from '../../utils/helpers';
import LoadingIndicator from '../../components/LoadingIndicator';
import ErrorView from '../../components/ErrorView';
import Icon from '../../components/Icon';
import Screen from '../../components/Screen'

export default function VideoListScreen() {
  const { theme } = useTheme();
  const [videos, setVideos] = useState<Video[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    apiRequest(METHODS.VIDEO, { page: '1' }).then(res => {
      if (res.success) setVideos(res.data as Video[]);
      else setError(res.message || 'Failed to load');
      setLoading(false);
    });
  }, []);

  if (loading) return <LoadingIndicator />;
  if (error) return <ErrorView message={error} />;

  return (
    <Screen title="Videos">
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <FlatList
        data={videos}
        keyExtractor={item => item.id.toString()}
        contentContainerStyle={{ paddingVertical: 8 }}
        ListEmptyComponent={<ErrorView message="No videos yet" />}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={[
              styles.row,
              { backgroundColor: theme.card, borderBottomColor: theme.border },
            ]}
            onPress={() =>
              item.video_url ? Linking.openURL(item.video_url) : null
            }
          >
            <Image
              source={{ uri: item.video_image || item.video_image_thumb }}
              style={styles.thumb}
              defaultSource={require('../../assets/placeholder.png')}
            />
            <View style={styles.info}>
              <Text
                style={[styles.title, { color: theme.title }]}
                numberOfLines={2}
              >
                {item.video_title}
              </Text>
              {item.total_views > 0 && (
                <Text style={[styles.meta, { color: theme.subTitle }]}>
                  {formatCount(item.total_views)} views
                </Text>
              )}
            </View>
            <Icon name="play-circle-outline" size={30} color={theme.accent} />
          </TouchableOpacity>
        )}
      />
    </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 10,
    marginHorizontal: 12,
    marginVertical: 4,
    borderRadius: 12,
  },
  thumb: { width: 88, height: 56, borderRadius: 8, backgroundColor: '#E0E0E0' },
  info: { flex: 1, marginLeft: 12 },
  title: { fontSize: 14, fontWeight: '600' },
  meta: { fontSize: 12, marginTop: 4 },
  play: { padding: 8 },
});
