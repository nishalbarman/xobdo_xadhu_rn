import React from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  Image,
  Alert,
} from 'react-native';
import { useTheme } from '../../theme';
import { useDownloads } from '../../context/DownloadsContext';
import { usePlayer } from '../../context/PlayerContext';
import { Song } from '../../utils/constants';
import { formatCount } from '../../utils/helpers';
import ErrorView from '../../components/ErrorView';
import Icon from '../../components/Icon';
import Screen from '../../components/Screen'

export default function DownloadScreen() {
  const { theme } = useTheme();
  const { downloads, downloading, removeDownload, getLocalPath } =
    useDownloads();
  const { playSong } = usePlayer();

  const confirmDelete = (id: number, title: string) => {
    Alert.alert('Delete download', `Remove "${title}" from downloads?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => removeDownload(id),
      },
    ]);
  };

  const playLocal = (record: any) => {
    const src = record.url || 'file://' + getLocalPath(record.id);
    if (!src) return;
    playSong({
      id: record.id,
      cat_id: '',
      album_id: '',
      mp3_type: 'audio',
      mp3_title: record.title,
      mp3_url: src,
      mp3_thumbnail_b: record.artwork,
      mp3_thumbnail_s: record.artwork,
      mp3_artist: record.artist,
      mp3_description: '',
      mp3_duration: '',
      total_views: 0,
      total_download: 0,
      category_name: '',
      rate_avg: 0,
      total_rate: 0,
      user_rate: 0,
      is_favourite: 0,
    } as Song);
  };

  const activeDownloads = Object.keys(downloading).map(id => ({
    id: Number(id),
    pct: downloading[Number(id)],
  }));

  return (
    <Screen title="Downloads">
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <FlatList
        data={downloads}
        keyExtractor={item => item.id.toString()}
        contentContainerStyle={{ paddingVertical: 8 }}
        ListHeaderComponent={
          activeDownloads.length > 0 ? (
            <View style={[styles.activeBox, { backgroundColor: theme.card }]}>
              <Text style={[styles.activeTitle, { color: theme.title }]}>
                Downloading ({activeDownloads.length})
              </Text>
              {activeDownloads.map(d => (
                <View key={d.id} style={styles.activeRow}>
                  <View
                    style={[
                      styles.progressBg,
                      { backgroundColor: theme.border },
                    ]}
                  >
                    <View
                      style={[
                        styles.progressFill,
                        { backgroundColor: theme.accent, width: `${d.pct}%` },
                      ]}
                    />
                  </View>
                  <Text style={[styles.activePct, { color: theme.subTitle }]}>
                    {d.pct}%
                  </Text>
                </View>
              ))}
            </View>
          ) : null
        }
        ListEmptyComponent={
          <ErrorView
            message={
              activeDownloads.length > 0
                ? 'Downloading...'
                : 'No downloads yet. Use the download button to save stories offline.'
            }
          />
        }
        renderItem={({ item }) => (
          <View
            style={[
              styles.row,
              { backgroundColor: theme.card, borderBottomColor: theme.border },
            ]}
          >
            <Image
              source={{ uri: item.artwork }}
              style={styles.thumb}
            />
            <View style={styles.info}>
              <Text
                style={[styles.title, { color: theme.title }]}
                numberOfLines={1}
              >
                {item.title}
              </Text>
              <Text
                style={[styles.artist, { color: theme.subTitle }]}
                numberOfLines={1}
              >
                {item.artist}
              </Text>
              <Text style={[styles.size, { color: theme.subTitle }]}>
                {formatCount(Math.round(item.size / 1024))} KB
              </Text>
            </View>
            <TouchableOpacity
              style={styles.action}
              onPress={() => playLocal(item)}
            >
              <Icon name="play-arrow" size={26} color={theme.accent} />
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.action}
              onPress={() => confirmDelete(item.id, item.title)}
            >
              <Icon name="delete-outline" size={24} color={theme.subTitle} />
            </TouchableOpacity>
          </View>
        )}
      />
    </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  activeBox: { margin: 12, padding: 14, borderRadius: 12 },
  activeTitle: { fontSize: 14, fontWeight: '600', marginBottom: 10 },
  activeRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 8 },
  progressBg: { flex: 1, height: 6, borderRadius: 3, overflow: 'hidden' },
  progressFill: { height: '100%', borderRadius: 3 },
  activePct: { fontSize: 11, width: 44, textAlign: 'right' },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 10,
    marginHorizontal: 12,
    marginVertical: 4,
    borderRadius: 12,
  },
  thumb: { width: 56, height: 56, borderRadius: 8, backgroundColor: '#E0E0E0' },
  info: { flex: 1, marginLeft: 12 },
  title: { fontSize: 14, fontWeight: '600' },
  artist: { fontSize: 12, marginTop: 2 },
  size: { fontSize: 11, marginTop: 2 },
  action: { padding: 10 },
});
