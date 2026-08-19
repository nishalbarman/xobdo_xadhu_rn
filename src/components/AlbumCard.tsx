import React from 'react';
import {
  Text,
  Image,
  View,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { useTheme } from '../theme';
import { Album } from '../utils/constants';

const { width } = Dimensions.get('window');
const CARD_WIDTH = (width - 48) / 2;

interface Props {
  album: Album;
  onPress: () => void;
}

export default function AlbumCard({ album, onPress }: Props) {
  const { theme } = useTheme();
  const rate = album.album_rate || 0;
  return (
    <TouchableOpacity
      style={[styles.card, { backgroundColor: theme.card }]}
      onPress={onPress}
      activeOpacity={0.7}
    >
      <Image
        source={{ uri: album.album_image }}
        style={styles.image}
        defaultSource={require('../assets/placeholder.png')}
      />
      {rate > 0 && (
        <View style={styles.rateBadge}>
          <MaterialIcons name="star" size={13} color="#f59e0b" />
          <Text style={styles.rateText}>{rate.toFixed(1)}</Text>
        </View>
      )}
      <Text style={[styles.name, { color: theme.title }]} numberOfLines={2}>
        {album.album_name}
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
  rateBadge: {
    position: 'absolute',
    top: 8,
    right: 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    backgroundColor: 'rgba(0,0,0,0.55)',
    borderRadius: 10,
    paddingHorizontal: 7,
    paddingVertical: 3,
  },
  rateText: { color: '#fff', fontSize: 12, fontWeight: '700' },
  name: { fontSize: 14, fontWeight: '600', padding: 10, textAlign: 'center' },
});