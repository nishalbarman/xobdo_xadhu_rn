import React from 'react';
import { View, Text, Image, TouchableOpacity, StyleSheet } from 'react-native';
import { useTheme } from '../theme';
import { Category } from '../utils/constants';

const SIZE = 76;

interface Props {
  category: Category;
  onPress: () => void;
}

export default function CategoryCard({ category, onPress }: Props) {
  const { theme } = useTheme();
  return (
    <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.7}>
      <View style={[styles.circle, { backgroundColor: theme.card, borderColor: theme.border }]}>
        <Image
          source={{ uri: category.category_image }}
          style={styles.image}
          defaultSource={require('../assets/placeholder.png')}
        />
      </View>
      <Text style={[styles.name, { color: theme.title }]} numberOfLines={1}>
        {category.category_name}
      </Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    width: 92,
    alignItems: 'center',
    marginRight: 14,
  },
  circle: {
    width: SIZE,
    height: SIZE,
    borderRadius: SIZE / 2,
    borderWidth: 1,
    overflow: 'hidden',
  },
  image: { width: '100%', height: '100%', resizeMode: 'cover' },
  name: {
    fontSize: 12.5,
    fontWeight: '600',
    marginTop: 6,
    textAlign: 'center',
  },
});