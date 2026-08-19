import { Platform } from 'react-native'

export const APP_PACKAGE = process.env.EXPO_APP_PACKAGE || 'com.xobdorn'

export const APP_API_KEY = process.env.EXPO_APP_API_KEY || 'xobdo_default_key'

const DEV_HOST = process.env.EXPO_SERVER_URL || Platform.OS === 'android' ? '10.0.2.2' : 'localhost'

export function resolveBaseUrl(): string {
  return `http://${DEV_HOST}:3000/api/speed_api`
}

export const API_BASE_URL = resolveBaseUrl()

export const METHODS = {
  LOGIN: 'user_login',
  REGISTER: 'user_register',
  FORGOT_PASSWORD: 'forgot_pass',
  PROFILE: 'user_profile',
  PROFILE_EDIT: 'user_profile_update',
  SINGLE_SONG: 'single_song',
  LATEST: 'latest',
  SEARCH: 'song_search',
  ALL_SONGS: 'all_songs',
  FAV: 'favourite_post',
  GET_FAV: 'get_favourite_post',
  RECENT: 'get_recent_songs',
  CAT_SONGS: 'cat_songs',
  ALBUM_SONGS: 'album_songs',
  ARTIST_SONGS: 'artist_name_songs',
  PLAYLIST_SONGS: 'playlist_songs',
  BANNER_SONGS: 'banner_songs',
  ALBUMS: 'album_list',
  ALBUMS_CAT_ID: 'album_list_cat_id',
  ALBUMS_BY_ARTIST: 'artist_album_list',
  HOME: 'home_new',
  ARTISTS: 'artist_list',
  CATS: 'cat_list',
  APP_DETAILS: 'app_details',
  RATING: 'song_rating',
  PLAYLISTS: 'playlist',
  REPORT: 'song_report',
  SUGGESTION: 'song_suggest',
  DOWNLOAD_COUNT: 'song_download',
  VIDEO: 'video_list',
  NEWS: 'news_list',
}

export const METHOD_NAMES: Record<string, string> = METHODS