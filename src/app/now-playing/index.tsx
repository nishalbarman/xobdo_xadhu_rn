import React, { useRef, useState, useEffect } from 'react';
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
  FlatList,
  Animated,
  Alert,
  PanResponder,
} from 'react-native';
import Share from 'react-native-share';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Icon from '../../components/Icon';
import { useTheme } from '../../theme';
import { usePlayer } from '../../context/PlayerContext';
import { useFavorites } from '../../context/FavoritesContext';
import { useAuth } from '../../context/AuthContext';
import { useDownloads } from '../../context/DownloadsContext';
import { apiRequest } from '../../api/client';
import { METHODS } from '../../api/config';
import { formatDuration } from '../../utils/helpers';
import Screen from '../../components/Screen'

const { width } = Dimensions.get('window');

export default function NowPlayingScreen() {
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();
  const {
    currentSong,
    queue,
    isPlaying,
    position,
    duration,
    isRepeat,
    isShuffle,
    playerError,
    togglePlayPause,
    playNext,
    playPrevious,
    toggleRepeat,
    toggleShuffle,
    playQueue,
    seekTo,
  } = usePlayer();
  const { isFav, toggleFav } = useFavorites();
  const { user } = useAuth();
  const { downloadSong, isDownloaded, downloading } = useDownloads();
  const [showQueue, setShowQueue] = useState(false);
  const [dragFraction, setDragFraction] = useState<number | null>(null);
  const trackWidth = useRef(0);
  const rotateAnim = useRef(new Animated.Value(0)).current;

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

  useEffect(() => {
    if (isPlaying) {
      const anim = Animated.loop(
        Animated.timing(rotateAnim, {
          toValue: 1,
          duration: 25000,
          useNativeDriver: true,
        }),
      );
      anim.start();
      return () => anim.stop();
    }
    rotateAnim.setValue(0);
  }, [isPlaying, rotateAnim]);

  const spin = rotateAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  if (!currentSong) {
    return (
      <View
        style={[
          styles.container,
          {
            backgroundColor: theme.background,
            justifyContent: 'center',
            alignItems: 'center',
          },
        ]}
      >
        <Text style={[styles.emptyText, { color: theme.subTitle }]}>
          No song playing
        </Text>
      </View>
    );
  }

  const progress = duration > 0 ? position / duration : 0;
  const display = dragFraction !== null ? dragFraction : progress;
  const fav = isFav(currentSong.id);
  const downloaded = isDownloaded(currentSong.id);
  const downloadPct = downloading[currentSong.id];

  const rateSong = async (rate: number) => {
    const res = await apiRequest(METHODS.RATING, {
      post_id: currentSong.id.toString(),
      user_id: user?.user_id || '0',
      rate: rate.toString(),
    });
    if (res.success && res.data.length > 0 && res.data[0].rate_avg) {
      Alert.alert('Thanks!', `Rating saved. Average: ${res.data[0].rate_avg}`);
    } else {
      Alert.alert('Error', 'Please sign in to rate stories');
    }
  };

  const handleShare = async () => {
    try {
      await Share.open({
        title: currentSong.mp3_title,
        message: `${currentSong.mp3_title} - ${currentSong.mp3_artist}\n${currentSong.mp3_url}`,
        url: currentSong.mp3_url,
      });
    } catch {}
  };

  const renderStars = () => {
    const userRate = currentSong.user_rate;
    const avg = currentSong.rate_avg;
    return (
      <View style={styles.ratingRow}>
        <View style={styles.stars}>
          {[1, 2, 3, 4, 5].map(star => (
            <TouchableOpacity key={star} onPress={() => rateSong(star)}>
              <Icon
                name={star <= userRate ? 'star' : 'star-border'}
                size={24}
                color={star <= userRate ? '#f99120' : theme.subTitle}
              />
            </TouchableOpacity>
          ))}
        </View>
        <Text style={[styles.ratingText, { color: theme.subTitle }]}>
          {avg > 0 ? `${avg.toFixed(1)}` : 'Rate this story'}
        </Text>
      </View>
    );
  };

  const renderQueueItem = ({ item }: { item: any }) => (
    <TouchableOpacity
      style={[
        styles.queueItem,
        {
          backgroundColor:
            item.id === currentSong.id ? theme.accent_50 : 'transparent',
        },
      ]}
      onPress={() => {
        setShowQueue(false);
        playQueue(
          queue,
          queue.findIndex(s => s.id === item.id),
        );
      }}
    >
      <Text
        style={[styles.queueTitle, { color: theme.title }]}
        numberOfLines={1}
      >
        {item.mp3_title}
      </Text>
      <Text
        style={[styles.queueArtist, { color: theme.subTitle }]}
        numberOfLines={1}
      >
        {item.mp3_artist}
      </Text>
    </TouchableOpacity>
  );

  return (
    <Screen title="Now Playing">
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      {!showQueue ? (
        <View style={[styles.content, { paddingBottom: insets.bottom + 12 }]}>
          <Animated.View
            style={[styles.artworkContainer, { transform: [{ rotate: spin }] }]}
          >
            <Image
              source={{
                uri: currentSong.mp3_thumbnail_b || currentSong.mp3_thumbnail_s,
              }}
              style={styles.artwork}
              defaultSource={require('../../assets/placeholder.png')}
            />
          </Animated.View>

          <Text
            style={[styles.title, { color: theme.title }]}
            numberOfLines={1}
          >
            {currentSong.mp3_title}
          </Text>
          <Text
            style={[styles.artist, { color: theme.subTitle }]}
            numberOfLines={1}
          >
            {currentSong.mp3_artist}
          </Text>
          {playerError ? (
            <Text style={styles.errorText}>{playerError}</Text>
          ) : null}

          {renderStars()}

          <View style={styles.progressContainer}>
            <View
              style={styles.progressHitArea}
              onLayout={e => (trackWidth.current = e.nativeEvent.layout.width)}
              {...panResponder.panHandlers}
            >
              <View
                style={[styles.progressBg, { backgroundColor: theme.border }]}
              >
                <View
                  style={[
                    styles.progressFill,
                    {
                      backgroundColor: theme.accent,
                      width: `${display * 100}%`,
                    },
                  ]}
                />
              </View>
            </View>
            <View style={styles.timeRow}>
              <Text style={[styles.time, { color: theme.subTitle }]}>
                {formatDuration(position)}
              </Text>
              <Text style={[styles.time, { color: theme.subTitle }]}>
                {formatDuration(duration)}
              </Text>
            </View>
          </View>

          <View style={styles.controls}>
            <TouchableOpacity style={styles.sideControl} onPress={toggleShuffle}>
              <Icon
                name="shuffle"
                size={24}
                color={isShuffle ? theme.accent : theme.subTitle}
              />
            </TouchableOpacity>
            <TouchableOpacity onPress={playPrevious}>
              <Icon name="skip-previous" size={38} color={theme.title} />
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.playButton, { backgroundColor: theme.accent }]}
              onPress={togglePlayPause}
              activeOpacity={0.85}
            >
              <Icon
                name={isPlaying ? 'pause' : 'play-arrow'}
                size={40}
                color="#FFFFFF"
                style={styles.playIcon}
              />
            </TouchableOpacity>
            <TouchableOpacity onPress={playNext}>
              <Icon name="skip-next" size={38} color={theme.title} />
            </TouchableOpacity>
            <TouchableOpacity style={styles.sideControl} onPress={toggleRepeat}>
              <Icon
                name="repeat"
                size={24}
                color={isRepeat ? theme.accent : theme.subTitle}
              />
            </TouchableOpacity>
          </View>

          <View style={styles.bottomRow}>
            <TouchableOpacity onPress={() => toggleFav(currentSong.id)}>
              <Icon
                name={fav ? 'favorite' : 'favorite-border'}
                size={26}
                color={fav ? '#E91E63' : theme.subTitle}
              />
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => {
                if (downloaded) {
                  Alert.alert('Downloaded', 'Already in your downloads.');
                  return;
                }
                if (downloadPct !== undefined) {
                  Alert.alert('Downloading', `Progress: ${downloadPct}%`);
                  return;
                }
                downloadSong(currentSong);
              }}
            >
              <View style={styles.bottomItem}>
                <Icon
                  name={downloaded ? 'check' : 'download'}
                  size={26}
                  color={
                    downloaded || downloadPct !== undefined
                      ? theme.accent
                      : theme.subTitle
                  }
                />
                {downloadPct !== undefined && (
                  <Text style={[styles.bottomPct, { color: theme.accent }]}>
                    {downloadPct}%
                  </Text>
                )}
              </View>
            </TouchableOpacity>
            <TouchableOpacity onPress={handleShare}>
              <Icon name="share" size={26} color={theme.subTitle} />
            </TouchableOpacity>
            <TouchableOpacity onPress={() => setShowQueue(true)}>
              <Icon name="queue-music" size={26} color={theme.subTitle} />
            </TouchableOpacity>
          </View>
        </View>
      ) : (
        <View style={styles.queueContainer}>
          <View style={styles.queueHeader}>
            <Text
              style={[styles.queueTitle, { color: theme.title, fontSize: 18 }]}
            >
              Up Next ({queue.length})
            </Text>
            <TouchableOpacity onPress={() => setShowQueue(false)}>
              <Icon name="close" size={26} color={theme.subTitle} />
            </TouchableOpacity>
          </View>
          <FlatList
            data={queue}
            renderItem={renderQueueItem}
            keyExtractor={item => item.id.toString()}
          />
        </View>
      )}
    </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { flex: 1, alignItems: 'center', paddingHorizontal: 24 },
  artworkContainer: {
    width: width * 0.55,
    height: width * 0.55,
    borderRadius: width * 0.275,
    marginTop: 24,
    marginBottom: 28,
    elevation: 8,
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 6 },
  },
  artwork: { width: '100%', height: '100%', borderRadius: width * 0.275 },
  title: {
    fontSize: 22,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 6,
  },
  artist: { fontSize: 16, marginBottom: 12 },
  errorText: {
    fontSize: 12,
    color: '#E53935',
    textAlign: 'center',
    marginBottom: 8,
    paddingHorizontal: 16,
  },
  ratingRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 16 },
  stars: { flexDirection: 'row', gap: 4 },
  ratingText: { fontSize: 12, marginLeft: 10 },
  progressContainer: { width: '100%', marginBottom: 20 },
  progressHitArea: {
    height: 18,
    justifyContent: 'center',
  },
  progressBg: { width: '100%', height: 5, borderRadius: 3, overflow: 'hidden' },
  progressFill: { height: '100%', borderRadius: 3 },
  timeRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 6,
  },
  time: { fontSize: 12 },
  controls: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 22,
    marginBottom: 28,
  },
  sideControl: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  playButton: {
    width: 72,
    height: 72,
    borderRadius: 36,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 6,
    shadowColor: '#000',
    shadowOpacity: 0.25,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
  },
  playIcon: {
    textAlign: 'center',
    lineHeight: 72,
  },
  bottomRow: { flexDirection: 'row', gap: 36 },
  bottomItem: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  bottomPct: { fontSize: 13, fontWeight: '600' },
  emptyText: { fontSize: 16 },
  queueContainer: { flex: 1, padding: 16 },
  queueHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  queueItem: { padding: 12, borderRadius: 8, marginBottom: 4 },
  queueTitle: { fontSize: 14 },
  queueArtist: { fontSize: 12, marginTop: 2 },
});
