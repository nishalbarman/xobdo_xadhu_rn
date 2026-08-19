import React from 'react';
import {
  Text,
  Image,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
} from 'react-native';
import { useTheme } from '../theme';
import { Playlist } from '../utils/constants';

const { width } = Dimensions.get('window');
const CARD_WIDTH = (width - 48) / 2;

interface Props {
  playlist: Playlist;
  onPress: () => void;
}

export default function PlaylistCard({ playlist, onPress }: Props) {
  const { theme } = useTheme();
  return (
    <TouchableOpacity
      style={[styles.card, { backgroundColor: theme.card }]}
      onPress={onPress}
      activeOpacity={0.7}
    >
      <Image
        source={{ uri: playlist.playlist_image }}
        style={styles.image}
        defaultSource={require('../assets/placeholder.png')}
      />
      <Text style={[styles.name, { color: theme.title }]} numberOfLines={2}>
        {playlist.playlist_name}
      </Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    width: CARD_WIDTH,
    borderRadius: 12,
    overflow: 'hidden',
    marginBottom: 12,
    elevation: 2,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
  },
  image: { width: '100%', height: CARD_WIDTH, resizeMode: 'cover' },
  name: { fontSize: 14, fontWeight: '600', padding: 10, textAlign: 'center' },
});
