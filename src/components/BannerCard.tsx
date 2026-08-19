import React from 'react';
import {
  Image,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
} from 'react-native';
import { Banner } from '../utils/constants';

const { width } = Dimensions.get('window');

interface Props {
  banner: Banner;
  onPress: () => void;
}

export default function BannerCard({ banner, onPress }: Props) {
  return (
    <TouchableOpacity
      style={styles.container}
      onPress={onPress}
      activeOpacity={0.8}
    >
      <Image
        source={{ uri: banner.banner_image }}
        style={styles.image}
        defaultSource={require('../assets/placeholder.png')}
      />
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    width: width - 48,
    height: 160,
    borderRadius: 16,
    overflow: 'hidden',
    marginRight: 12,
  },
  image: { width: '100%', height: '100%', resizeMode: 'cover' },
});