import React from 'react';
import { View, Text, Image, TouchableOpacity, StyleSheet } from 'react-native';
import Icon from './Icon';
import { useTheme } from '../theme';
import { Song } from '../utils/constants';
import { formatDuration, truncate } from '../utils/helpers';

interface Props {
  song: Song;
  onPress: () => void;
  onMenu?: () => void;
}

export default function SongCard({ song, onPress, onMenu }: Props) {
  const { theme } = useTheme();

  return (
    <TouchableOpacity
      style={[styles.container, { backgroundColor: theme.card }]}
      onPress={onPress}
      activeOpacity={0.7}
    >
      <Image
        source={{ uri: song.mp3_thumbnail_s || song.mp3_thumbnail_b }}
        style={styles.thumbnail}
        defaultSource={require('../assets/placeholder.png')}
      />
      <View style={styles.info}>
        <Text style={[styles.title, { color: theme.title }]} numberOfLines={1}>
          {truncate(song.mp3_title, 30)}
        </Text>
        <Text
          style={[styles.artist, { color: theme.subTitle }]}
          numberOfLines={1}
        >
          {song.mp3_artist}
        </Text>
        <View style={styles.meta}>
          <Text style={[styles.metaText, { color: theme.subTitle }]}>
            {formatDuration(parseInt(song.mp3_duration) || 0)}
          </Text>
          {song.total_views > 0 && (
            <Text style={[styles.metaText, { color: theme.subTitle }]}>
              {song.total_views} views
            </Text>
          )}
        </View>
      </View>
      {onMenu && (
        <TouchableOpacity style={styles.menu} onPress={onMenu}>
          <Icon name="more-horiz" size={22} color={theme.subTitle} />
        </TouchableOpacity>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    padding: 12,
    marginHorizontal: 12,
    marginVertical: 4,
    borderRadius: 12,
    elevation: 2,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
  },
  thumbnail: {
    width: 56,
    height: 56,
    borderRadius: 8,
    backgroundColor: '#E0E0E0',
  },
  info: { flex: 1, marginLeft: 12, justifyContent: 'center' },
  title: { fontSize: 15, fontWeight: '600', marginBottom: 2 },
  artist: { fontSize: 13, marginBottom: 4 },
  meta: { flexDirection: 'row', gap: 12 },
  metaText: { fontSize: 11 },
  menu: { justifyContent: 'center', paddingHorizontal: 8 },
});
