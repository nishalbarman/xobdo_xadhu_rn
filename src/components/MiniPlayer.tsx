import React, { useRef, useState } from 'react';
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  StyleSheet,
  Pressable,
  PanResponder,
} from 'react-native';
import Icon from './Icon';
import { useTheme } from '../theme';
import { usePlayer } from '../context/PlayerContext';
import { truncate } from '../utils/helpers';

interface Props {
  onPress: () => void;
}

export default function MiniPlayer({ onPress }: Props) {
  const { theme } = useTheme();
  const {
    currentSong,
    isPlaying,
    togglePlayPause,
    position,
    duration,
    seekTo,
  } = usePlayer();
  const [dragFraction, setDragFraction] = useState<number | null>(null);
  const trackWidth = useRef(0);

  const handleDrag = (evt: any) => {
    const w = trackWidth.current;
    if (w <= 0) return;
    const f = Math.min(Math.max(evt.nativeEvent.locationX / w, 0), 1);
    setDragFraction(f);
  };

  const commitDrag = () => {
    if (dragFraction !== null) {
      seekTo(dragFraction * duration);
    }
    setDragFraction(null);
  };

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderGrant: handleDrag,
      onPanResponderMove: handleDrag,
      onPanResponderRelease: commitDrag,
      onPanResponderTerminate: () => setDragFraction(null),
    }),
  ).current;

  if (!currentSong) return null;

  const progress = duration > 0 ? Math.min(position / duration, 1) : 0;
  const display = dragFraction !== null ? dragFraction : progress;

  return (
    <Pressable
      style={[
        styles.container,
        { backgroundColor: theme.card, borderTopColor: theme.border },
      ]}
      onPress={onPress}
    >
      <Image
        source={{
          uri: currentSong.mp3_thumbnail_s || currentSong.mp3_thumbnail_b,
        }}
        style={[styles.thumbnail, { backgroundColor: theme.border }]}
        defaultSource={require('../assets/placeholder.png')}
      />
      <View style={styles.info}>
        <Text style={[styles.title, { color: theme.title }]} numberOfLines={1}>
          {truncate(currentSong.mp3_title, 26)}
        </Text>
        <Text
          style={[styles.artist, { color: theme.subTitle }]}
          numberOfLines={1}
        >
          {currentSong.mp3_artist}
        </Text>
      </View>
      <TouchableOpacity
        style={[styles.playChip, { backgroundColor: theme.accent }]}
        onPress={togglePlayPause}
        activeOpacity={0.8}
      >
        <Icon
          name={isPlaying ? 'pause' : 'play-arrow'}
          size={26}
          color="#FFFFFF"
          style={styles.playIcon}
        />
      </TouchableOpacity>
      <TouchableOpacity style={styles.expandBtn} onPress={onPress}>
        <Icon name="keyboard-arrow-up" size={26} color={theme.subTitle} />
      </TouchableOpacity>
      <View
        style={styles.progressHitArea}
        onLayout={e => (trackWidth.current = e.nativeEvent.layout.width)}
        {...panResponder.panHandlers}
      >
        <View style={[styles.progressTrack, { backgroundColor: theme.border }]}>
          <View
            style={[
              styles.progressFill,
              { backgroundColor: theme.accent, width: `${display * 100}%` },
            ]}
          />
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderTopWidth: 0.5,
  },
  thumbnail: {
    width: 44,
    height: 44,
    borderRadius: 10,
  },
  info: { flex: 1, marginLeft: 12 },
  title: { fontSize: 14, fontWeight: '600' },
  artist: { fontSize: 12, marginTop: 2 },
  playChip: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 8,
  },
  playIcon: {
    textAlign: 'center',
    lineHeight: 40,
  },
  expandBtn: {
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  progressHitArea: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: 14,
    justifyContent: 'flex-end',
  },
  progressTrack: {
    height: 3,
  },
  progressFill: {
    height: '100%',
  },
});