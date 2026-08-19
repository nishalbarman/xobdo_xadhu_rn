export const RECENT_LIMIT = 20

export const PAGINATION_LIMIT = 20

export const COLORS = {
  white: '#FFFFFF',
  black: '#000000',
  transparent: 'transparent',
  overlay: 'rgba(0,0,0,0.5)',
}

export interface Song {
  id: number
  cat_id: string
  album_id: string
  mp3_type: string
  mp3_title: string
  mp3_url: string
  mp3_thumbnail_b: string
  mp3_thumbnail_s: string
  mp3_artist: string
  mp3_description: string
  mp3_duration: string
  total_views: number
  total_download: number
  category_name: string
  rate_avg: number
  total_rate: number
  user_rate: number
  is_favourite: number
}

export interface Category {
  id: number
  category_name: string
  category_image: string
  category_image_thumb: string
}

export interface Album {
  id: number
  album_name: string
  album_image: string
  album_cover?: string
  album_image_thumb: string
  album_rate?: number
  total_views?: number
  category_name?: string
}

export interface Artist {
  id: number
  artist_name: string
  artist_image: string
  artist_image_thumb: string
}

export interface Banner {
  id: number
  banner_title: string
  banner_sort_info: string
  banner_image: string
}

export interface Playlist {
  id: number
  playlist_name: string
  playlist_image: string
  playlist_image_thumb: string
}

export interface Video {
  id: number
  video_title: string
  video_description: string
  video_image: string
  video_image_thumb: string
  video_url: string
  total_views: number
  total_share: number
}

export interface NewsItem {
  id: number
  title: string
  url: string
}

export interface User {
  user_id: string
  user_name: string
  email: string
  phone?: string
  auth_id?: string
  login_type?: string
}
