import React, { useState } from 'react'
import { Song } from '../utils/constants'
import SongCardMenu from '../components/SongCardMenu'

export function useSongMenu() {
  const [menuSong, setMenuSong] = useState<Song | null>(null)

  const openMenu = (song: Song) => setMenuSong(song)

  const menu = (
    <SongCardMenu
      song={menuSong}
      visible={!!menuSong}
      onClose={() => setMenuSong(null)}
    />
  )

  return { openMenu, menu }
}