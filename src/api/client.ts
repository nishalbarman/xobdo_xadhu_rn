import { API_BASE_URL, APP_API_KEY, APP_PACKAGE } from './config'
import {
  Song, Category, Album, Artist, Banner, Playlist, Video, NewsItem, User,
} from '../utils/constants'

export interface ApiResult {
  success: boolean
  message: string
  data: any[]
  raw: any
}

function md5(input: string): string {
  const rotateLeft = (x: number, c: number) => (x << c) | (x >>> (32 - c))
  const utf8 = unescape(encodeURIComponent(input))
  const bytes: number[] = []
  for (let i = 0; i < utf8.length; i++) bytes.push(utf8.charCodeAt(i))
  const bitLen = bytes.length * 8
  bytes.push(0x80)
  while (bytes.length % 64 !== 56) bytes.push(0)
  for (let i = 0; i < 8; i++) bytes.push(Math.floor(bitLen / Math.pow(2, 8 * i)) % 256)

  let a0 = 0x67452301, b0 = 0xefcdab89, c0 = 0x98badcfe, d0 = 0x10325476
  const s = [7, 12, 17, 22, 7, 12, 17, 22, 7, 12, 17, 22, 7, 12, 17, 22, 5, 9, 14, 20, 5, 9, 14, 20, 5, 9, 14, 20, 5, 9, 14, 20, 4, 11, 16, 23, 4, 11, 16, 23, 4, 11, 16, 23, 4, 11, 16, 23, 6, 10, 15, 21, 6, 10, 15, 21, 6, 10, 15, 21, 6, 10, 15, 21]
  const k: number[] = []
  for (let i = 0; i < 64; i++) k.push(Math.floor(Math.abs(Math.sin(i + 1)) * 4294967296))

  for (let off = 0; off < bytes.length; off += 64) {
    const m: number[] = []
    for (let i = 0; i < 16; i++) {
      m.push(bytes[off + i * 4] | (bytes[off + i * 4 + 1] << 8) | (bytes[off + i * 4 + 2] << 16) | (bytes[off + i * 4 + 3] << 24))
    }
    let a = a0, b = b0, c = c0, d = d0
    for (let i = 0; i < 64; i++) {
      let f: number, g: number
      if (i < 16) { f = (b & c) | (~b & d); g = i }
      else if (i < 32) { f = (d & b) | (~d & c); g = (5 * i + 1) % 16 }
      else if (i < 48) { f = b ^ c ^ d; g = (3 * i + 5) % 16 }
      else { f = c ^ (b | ~d); g = (7 * i) % 16 }
      const tmp = d
      d = c
      c = b
      b = (b + rotateLeft((a + f + k[i] + m[g]) >>> 0, s[i])) >>> 0
      a = tmp
    }
    a0 = (a0 + a) >>> 0
    b0 = (b0 + b) >>> 0
    c0 = (c0 + c) >>> 0
    d0 = (d0 + d) >>> 0
  }

  const toHex = (n: number) => n.toString(16).padStart(8, '0')
  return toHex(a0) + toHex(b0) + toHex(c0) + toHex(d0)
}

const B64_CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/'

function toBase64(str: string): string {
  const bytes: number[] = []
  for (let i = 0; i < str.length; i++) {
    let code = str.charCodeAt(i)
    if (code < 0x80) bytes.push(code)
    else if (code < 0x800) {
      bytes.push(0xc0 | (code >> 6), 0x80 | (code & 0x3f))
    } else if (code >= 0xd800 && code <= 0xdbff && i + 1 < str.length) {
      const next = str.charCodeAt(i + 1)
      if (next >= 0xdc00 && next <= 0xdfff) {
        code = 0x10000 + ((code - 0xd800) << 10) + (next - 0xdc00)
        i++
        bytes.push(0xf0 | (code >> 18), 0x80 | ((code >> 12) & 0x3f), 0x80 | ((code >> 6) & 0x3f), 0x80 | (code & 0x3f))
        continue
      }
      bytes.push(0xef, 0xbf, 0xbd)
    } else {
      bytes.push(0xe0 | (code >> 12), 0x80 | ((code >> 6) & 0x3f), 0x80 | (code & 0x3f))
    }
  }
  let out = ''
  for (let i = 0; i < bytes.length; i += 3) {
    const b1 = bytes[i]
    const b2 = i + 1 < bytes.length ? bytes[i + 1] : NaN
    const b3 = i + 2 < bytes.length ? bytes[i + 2] : NaN
    out += B64_CHARS[b1 >> 2]
    out += B64_CHARS[((b1 & 3) << 4) | ((isNaN(b2) ? 0 : b2) >> 4)]
    out += isNaN(b2) ? '=' : B64_CHARS[((b2 & 15) << 2) | ((isNaN(b3) ? 0 : b3) >> 6)]
    out += isNaN(b3) ? '=' : B64_CHARS[b3 & 63]
  }
  return out
}

function toNum(v: any, fallback = 0): number {
  const n = parseInt(v, 10)
  return isNaN(n) ? fallback : n
}

function toStr(v: any, fallback = ''): string {
  return v === null || v === undefined ? fallback : String(v)
}

function normalizeSong(item: any): Song {
  return {
    id: toNum(item.id),
    cat_id: toStr(item.cat_id),
    album_id: toStr(item.album_id),
    mp3_type: toStr(item.mp3_type),
    mp3_title: toStr(item.mp3_title),
    mp3_url: toStr(item.mp3_url),
    mp3_thumbnail_b: toStr(item.mp3_thumbnail_b),
    mp3_thumbnail_s: toStr(item.mp3_thumbnail_s),
    mp3_artist: toStr(item.mp3_artist),
    mp3_description: toStr(item.mp3_description),
    mp3_duration: toStr(item.mp3_duration),
    total_views: toNum(item.total_views),
    total_download: toNum(item.total_download),
    category_name: toStr(item.category_name),
    rate_avg: toNum(item.rate_avg, 0),
    total_rate: toNum(item.total_rate),
    user_rate: toNum(item.user_rate),
    is_favourite: item.is_favourite ? 1 : 0,
  }
}

function normalizeCategory(item: any): Category {
  return {
    id: toNum(item.cid),
    category_name: toStr(item.category_name),
    category_image: toStr(item.category_image),
    category_image_thumb: toStr(item.category_image_thumb),
  }
}

function normalizeAlbum(item: any): Album {
  return {
    id: toNum(item.aid),
    album_name: toStr(item.album_name),
    album_image: toStr(item.album_image),
    album_image_thumb: toStr(item.album_image_thumb),
    category_name: toStr(item.category_name),
  }
}

function normalizeArtist(item: any): Artist {
  return {
    id: toNum(item.id),
    artist_name: toStr(item.artist_name),
    artist_image: toStr(item.artist_image),
    artist_image_thumb: toStr(item.artist_image_thumb),
  }
}

function normalizeBanner(item: any): Banner {
  return {
    id: toNum(item.bid),
    banner_title: toStr(item.banner_title),
    banner_sort_info: toStr(item.banner_sort_info),
    banner_image: toStr(item.banner_image),
  }
}

function normalizePlaylist(item: any): Playlist {
  return {
    id: toNum(item.pid),
    playlist_name: toStr(item.playlist_name),
    playlist_image: toStr(item.playlist_image),
    playlist_image_thumb: toStr(item.playlist_image_thumb),
  }
}

function normalizeVideo(item: any): Video {
  return {
    id: toNum(item.id),
    video_title: toStr(item.video_title),
    video_description: toStr(item.video_description),
    video_image: toStr(item.video_image),
    video_image_thumb: toStr(item.video_image_thumb),
    video_url: toStr(item.video_url),
    total_views: toNum(item.total_views),
    total_share: toNum(item.total_share),
  }
}

function normalizeNews(item: any): NewsItem {
  return {
    id: toNum(item.id),
    title: toStr(item.title),
    url: toStr(item.url),
  }
}

function normalizeUser(item: any): User {
  return {
    user_id: toStr(item.user_id),
    user_name: toStr(item.name) || toStr(item.user_name),
    email: toStr(item.email),
    phone: toStr(item.phone),
    auth_id: toStr(item.auth_id),
    login_type: toStr(item.login_type),
  }
}

export function normalizeItem(item: any): any {
  if (!item || typeof item !== 'object') return item
  if (item.mp3_title !== undefined || item.mp3_url !== undefined) return normalizeSong(item)
  if (item.cid !== undefined) return normalizeCategory(item)
  if (item.aid !== undefined) return normalizeAlbum(item)
  if (item.bid !== undefined) return normalizeBanner(item)
  if (item.pid !== undefined && item.playlist_name !== undefined) return normalizePlaylist(item)
  if (item.video_title !== undefined) return normalizeVideo(item)
  if (item.title !== undefined && item.url !== undefined && item.video_url === undefined) return normalizeNews(item)
  if (item.artist_name !== undefined) return normalizeArtist(item)
  if (item.user_id !== undefined) return normalizeUser(item)
  return item
}

export function normalizePayload(payload: any): any {
  if (Array.isArray(payload)) return payload.map(normalizeItem)
  if (payload && typeof payload === 'object') {
    const out: Record<string, any> = {}
    for (const key of Object.keys(payload)) {
      const val = payload[key]
      if (Array.isArray(val)) out[key] = val.map(normalizeItem)
      else out[key] = val
    }
    return out
  }
  return payload
}

function buildPayload(method: string, extra: Record<string, string> = {}) {
  const salt = Math.floor(Math.random() * 900).toString()
  return {
    sign: md5(APP_API_KEY + salt),
    salt,
    method_name: method,
    package_name: APP_PACKAGE,
    ...extra,
  }
}

export async function apiRequest(method: string, params: Record<string, string> = {}): Promise<ApiResult> {
  const payload = buildPayload(method, params)
  const formData = new FormData()
  formData.append('data', toBase64(JSON.stringify(payload)))

  try {
    const res = await fetch(API_BASE_URL, {
      method: 'POST',
      body: formData,
    })
    const json = await res.json()
    const root = json.TAMIL_AUDIO_PRO
    const normalized = normalizePayload(root)
    const arr = Array.isArray(normalized) ? normalized : []
    const dataItems = arr.filter((i: any) => !i.success)
    const statusItem = arr.find((i: any) => i.success)
    return {
      success: statusItem?.success === '1',
      message: statusItem?.msg || '',
      data: dataItems,
      raw: normalized,
    }
  } catch {
    return { success: false, message: 'Network error', data: [], raw: null }
  }
}

export async function apiUpload(method: string, params: Record<string, any>): Promise<ApiResult> {
  const payload = buildPayload(method, {})
  const formData = new FormData()
  formData.append('data', toBase64(JSON.stringify(payload)))
  for (const key of Object.keys(params)) {
    const val = params[key]
    if (val !== undefined && val !== null) formData.append(key, val)
  }
  try {
    const res = await fetch(API_BASE_URL, { method: 'POST', body: formData })
    const json = await res.json()
    const root = json.TAMIL_AUDIO_PRO
    const arr = Array.isArray(root) ? root : []
    const dataItems = arr.filter((i: any) => !i.success)
    const statusItem = arr.find((i: any) => i.success)
    return {
      success: statusItem?.success === '1',
      message: statusItem?.msg || '',
      data: dataItems,
      raw: root,
    }
  } catch {
    return { success: false, message: 'Network error', data: [], raw: null }
  }
}