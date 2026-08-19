import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  FlatList,
  RefreshControl,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '../../theme';
import { apiRequest } from '../../api/client';
import { METHODS } from '../../api/config';
import {
  Song,
  Category,
  Album,
  Artist,
  Banner,
  Playlist,
} from '../../utils/constants';
import { usePlayer } from '../../context/PlayerContext';
import { useAuth } from '../../context/AuthContext';
import { useSongMenu } from '../../hooks/useSongMenu';
import SongCard from '../../components/SongCard';
import CategoryCard from '../../components/CategoryCard';
import AlbumCard from '../../components/AlbumCard';
import ArtistCard from '../../components/ArtistCard';
import BannerCard from '../../components/BannerCard';
import PlaylistCard from '../../components/PlaylistCard';
import LoadingIndicator from '../../components/LoadingIndicator';
import { useRouter } from 'expo-router';

export default function HomeScreen() {
  const router = useRouter();
  const { theme } = useTheme();
  const { playQueue, recentIds } = usePlayer();
  const { user } = useAuth();
  const { openMenu, menu } = useSongMenu();
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [categories, setCategories] = useState<Category[]>([]);
  const [recentSongs, setRecentSongs] = useState<Song[]>([]);
  const [albums, setAlbums] = useState<Album[]>([]);
  const [trendingAlbums, setTrendingAlbums] = useState<Album[]>([]);
  const [topAlbums, setTopAlbums] = useState<Album[]>([]);
  const [artists, setArtists] = useState<Artist[]>([]);
  const [banners, setBanners] = useState<Banner[]>([]);
  const [playlists, setPlaylists] = useState<Playlist[]>([]);

  const loadData = useCallback(async () => {
    const userId = user?.user_id || '0';
    const res = await apiRequest(METHODS.HOME, { user_id: userId });
    if (res.raw) {
      setBanners(res.raw.home_banner || []);
      setAlbums(res.raw.latest_album || []);
      setTrendingAlbums(res.raw.trending_album || []);
      setTopAlbums(res.raw.top_album || []);
      setArtists(res.raw.latest_artist || []);
    }
    setLoading(false);
    setRefreshing(false);
  }, [user]);

  const loadCategories = useCallback(async () => {
    const res = await apiRequest(METHODS.CATS);
    if (res.success) setCategories(res.data as Category[]);
  }, []);

  const loadPlaylists = useCallback(async () => {
    const res = await apiRequest(METHODS.PLAYLISTS);
    if (res.success) setPlaylists(res.data as Playlist[]);
  }, []);

  const loadRecents = useCallback(async () => {
    if (recentIds.length === 0) {
      setRecentSongs([]);
      return;
    }
    const res = await apiRequest(METHODS.RECENT, {
      songs_ids: recentIds.join(','),
      page: '1',
      user_id: user?.user_id || '0',
    });
    if (res.success && res.data.length > 0) {
      setRecentSongs(res.data[0].songs_list || []);
    }
  }, [recentIds, user]);

  useEffect(() => {
    loadData();
    loadCategories();
    loadPlaylists();
  }, [loadData, loadCategories, loadPlaylists]);

  useEffect(() => {
    loadRecents();
  }, [loadRecents]);

  const onRefresh = () => {
    setRefreshing(true);
    loadData();
    loadCategories();
    loadPlaylists();
    loadRecents();
  };

  const renderSection = (title: string, onSeeAll?: () => void) => (
    <View style={styles.sectionHeader}>
      <Text style={[styles.sectionTitle, { color: theme.title }]}>{title}</Text>
      {onSeeAll && (
        <TouchableOpacity onPress={onSeeAll}>
          <Text style={[styles.seeAll, { color: theme.accent }]}>See All</Text>
        </TouchableOpacity>
      )}
    </View>
  );

  const renderAlbumGrid = (albumList: Album[]) => (
    <FlatList
      data={albumList.slice(0, 4)}
      numColumns={2}
      scrollEnabled={false}
      columnWrapperStyle={{ paddingHorizontal: 16, gap: 12 }}
      keyExtractor={item => item.id.toString()}
      renderItem={({ item }) => (
        <AlbumCard
          album={item}
          onPress={() =>
            router.push({
              pathname: '/song-list',
              params: {
                type: 'album',
                id: String(item.id),
                title: item.album_name,
              },
            })
          }
        />
      )}
    />
  );

  if (loading) return <LoadingIndicator />;

  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: theme.background }]}
      edges={['top']}
    >
      <View style={styles.header}>
        <View>
          <Text style={[styles.headerTitle, { color: theme.title }]}>
            Xobdo
          </Text>
          <Text style={[styles.headerSub, { color: theme.subTitle }]}>
            Assamese Audio Stories
          </Text>
        </View>
      </View>
      <ScrollView
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={theme.accent}
          />
        }
        contentContainerStyle={{ paddingBottom: 110 }}
      >
        {banners.length > 0 && (
          <>
            {renderSection('Featured')}
            <FlatList
              data={banners}
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{ paddingHorizontal: 16 }}
              keyExtractor={item => item.id.toString()}
              renderItem={({ item }) => (
                <BannerCard
                  banner={item}
                  onPress={() =>
                    router.push({
                      pathname: '/song-list',
                      params: {
                        type: 'banner',
                        id: String(item.id),
                        title: item.banner_title,
                      },
                    })
                  }
                />
              )}
            />
          </>
        )}

        {categories.length > 0 && (
          <>
            {renderSection('Categories', () => router.push('/categories'))}
            <FlatList
              data={categories}
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{ paddingHorizontal: 16 }}
              keyExtractor={item => item.id.toString()}
              renderItem={({ item }) => (
                <CategoryCard
                  category={item}
                  onPress={() =>
                    router.push({
                      pathname: '/song-list',
                      params: {
                        type: 'category',
                        id: String(item.id),
                        title: item.category_name,
                      },
                    })
                  }
                />
              )}
            />
          </>
        )}

        {trendingAlbums.length > 0 && (
          <>
            {renderSection('Trending', () => router.push('/collections'))}
            {renderAlbumGrid(trendingAlbums)}
          </>
        )}

        {albums.length > 0 && (
          <>
            {renderSection('Latest Stories', () => router.push('/collections'))}
            {renderAlbumGrid(albums)}
          </>
        )}

        {recentSongs.length > 0 && (
          <>
            {renderSection('Recently Played')}
            <FlatList
              data={recentSongs.slice(0, 6)}
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{ paddingHorizontal: 16 }}
              keyExtractor={item => item.id.toString()}
              renderItem={({ item }) => (
                <SongCard
                  song={item}
                  onPress={() =>
                    playQueue(
                      recentSongs,
                      recentSongs.findIndex(s => s.id === item.id),
                    )
                  }
                  onMenu={() => openMenu(item)}
                />
              )}
            />
          </>
        )}

        {topAlbums.length > 0 && (
          <>
            {renderSection('Collections', () => router.push('/collections'))}
            {renderAlbumGrid(topAlbums)}
          </>
        )}

        {artists.length > 0 && (
          <>
            {renderSection('Authors', () => router.push('/authors'))}
            <FlatList
              data={artists}
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{ paddingHorizontal: 16 }}
              keyExtractor={item => item.id.toString()}
              renderItem={({ item }) => (
                <ArtistCard
                  artist={item}
                  onPress={() =>
                    router.push({
                      pathname: '/song-list',
                      params: {
                        type: 'artist',
                        id: String(item.artist_name),
                        title: item.artist_name,
                      },
                    })
                  }
                />
              )}
            />
          </>
        )}

        {playlists.length > 0 && (
          <>
            {renderSection('Playlists', () => router.push('/playlists'))}
            <FlatList
              data={playlists.slice(0, 4)}
              numColumns={2}
              scrollEnabled={false}
              columnWrapperStyle={{ paddingHorizontal: 16, gap: 12 }}
              keyExtractor={item => item.id.toString()}
              renderItem={({ item }) => (
                <PlaylistCard
                  playlist={item}
                  onPress={() =>
                    router.push({
                      pathname: '/song-list',
                      params: {
                        type: 'playlist',
                        id: String(item.id),
                        title: item.playlist_name,
                      },
                    })
                  }
                />
              )}
            />
          </>
        )}
      </ScrollView>
      {menu}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 6,
  },
  headerTitle: { fontSize: 24, fontWeight: '700', letterSpacing: -0.3 },
  headerSub: { fontSize: 13, marginTop: 2 },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 22,
    paddingBottom: 12,
  },
  sectionTitle: { fontSize: 18, fontWeight: 'bold' },
  seeAll: { fontSize: 14, fontWeight: '600' },
});
