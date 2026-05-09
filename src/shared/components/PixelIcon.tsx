/**
 * PixelIcon - Renders a small pixel-art icon using a grid of RN Views.
 *
 * Each icon is defined as a 2D array (rows x cols) where each cell is
 * either null (transparent) or a color key from the theme palette.
 *
 * This gives us genuine pixel-art icons without Skia — pure RN Views
 * at the project's 4px base unit.
 */

import React from 'react';
import { View, StyleSheet } from 'react-native';
import { colors } from '@shared/constants/theme';

export type PixelIconName =
  | 'home'
  | 'park'
  | 'boarding'
  | 'profile'
  | 'heart'
  | 'heart-filled'
  | 'star'
  | 'chat'
  | 'settings'
  | 'search'
  | 'plus'
  | 'close'
  | 'check'
  | 'arrow-left'
  | 'arrow-right'
  | 'send'
  | 'like'
  | 'food'
  | 'play'
  | 'sleep'
  | 'wash'
  | 'pet'
  | 'clock'
  | 'users'
  | 'bell'
  | 'photo'
  | 'location'
  | 'info'
  | 'lock'
  | 'user'
  | 'coin'
  | 'help';

// Each sprite is a 2D grid: rows[col[color|null]]
// null = transparent, string = color key from theme colors
const SPRITES: Record<PixelIconName, (string | null)[][]> = {
  // ── 8×8 tab icons ──────────────────────────────────────
  home: [
    [null, null, 'wood', 'wood', 'wood', 'wood', null, null],
    [null, 'wood', 'woodDark', 'woodDark', 'woodDark', 'woodDark', 'wood', null],
    ['wood', 'woodDark', null, null, null, null, 'woodDark', 'wood'],
    ['wood', 'woodDark', null, null, null, null, 'woodDark', 'wood'],
    ['wood', 'woodDark', null, null, null, null, 'woodDark', 'wood'],
    ['wood', 'woodDark', 'grass', 'grass', 'grass', 'grass', 'woodDark', 'wood'],
    [null, 'wood', 'grass', 'grass', 'grass', 'grass', 'wood', null],
    [null, null, 'wood', 'wood', 'wood', 'wood', null, null],
  ],
  park: [
    [null, null, 'grass', 'grass', 'grass', 'grass', null, null],
    [null, 'grass', 'grass', 'grassLight', 'grassLight', 'grass', 'grass', null],
    ['grass', 'grass', 'sky', 'sky', 'sky', 'sky', 'grass', 'grass'],
    ['grass', 'wood', 'wood', 'wood', 'wood', 'wood', 'wood', 'grass'],
    ['grass', 'woodDark', 'wood', 'wood', 'wood', 'wood', 'woodDark', 'grass'],
    [null, 'grass', 'woodDark', null, null, 'woodDark', 'grass', null],
    [null, null, 'grass', null, null, 'grass', null, null],
    [null, null, 'grass', null, null, 'grass', null, null],
  ],
  boarding: [
    [null, 'wood', 'wood', 'wood', 'wood', 'wood', 'wood', null],
    ['wood', 'creamDark', 'creamDark', 'creamDark', 'creamDark', 'creamDark', 'creamDark', 'wood'],
    ['wood', 'creamDark', null, 'brownDark', 'brownDark', null, 'creamDark', 'wood'],
    ['wood', 'creamDark', null, 'brownDark', 'brownDark', null, 'creamDark', 'wood'],
    ['wood', 'creamDark', 'creamDark', 'creamDark', 'creamDark', 'creamDark', 'creamDark', 'wood'],
    ['wood', 'woodDark', 'woodDark', 'woodDark', 'woodDark', 'woodDark', 'woodDark', 'wood'],
    [null, 'wood', 'heart', null, null, 'heart', 'wood', null],
    [null, null, 'wood', 'wood', 'wood', 'wood', null, null],
  ],
  profile: [
    [null, null, 'wood', 'wood', 'wood', 'wood', null, null],
    [null, 'wood', 'creamDark', 'creamDark', 'creamDark', 'creamDark', 'wood', null],
    ['wood', 'creamDark', 'black', 'creamDark', 'creamDark', 'black', 'creamDark', 'wood'],
    ['wood', 'creamDark', 'creamDark', 'woodDark', 'woodDark', 'creamDark', 'creamDark', 'wood'],
    ['wood', 'creamDark', 'creamDark', 'creamDark', 'creamDark', 'creamDark', 'creamDark', 'wood'],
    ['wood', 'creamDark', 'woodDark', 'creamDark', 'creamDark', 'woodDark', 'creamDark', 'wood'],
    [null, 'wood', 'creamDark', 'woodDark', 'woodDark', 'creamDark', 'wood', null],
    [null, null, 'wood', 'wood', 'wood', 'wood', null, null],
  ],

  // ── 6×6 small icons ────────────────────────────────────
  heart: [
    [null, 'heart', null, null, 'heart', null],
    ['heart', 'heart', 'heart', 'heart', 'heart', 'heart'],
    ['heart', 'heart', 'heart', 'heart', 'heart', 'heart'],
    ['heart', 'heart', 'heart', 'heart', 'heart', 'heart'],
    [null, 'heart', 'heart', 'heart', 'heart', null],
    [null, null, 'heart', 'heart', null, null],
    [null, null, null, null, null, null],
  ],
  'heart-filled': [
    [null, 'heart', null, null, 'heart', null],
    ['heart', 'heart', 'heart', 'heart', 'heart', 'heart'],
    ['heart', 'heart', 'heart', 'heart', 'heart', 'heart'],
    ['heart', 'heart', 'heart', 'heart', 'heart', 'heart'],
    [null, 'heart', 'heart', 'heart', 'heart', null],
    [null, null, 'heart', 'heart', null, null],
  ],
  star: [
    [null, null, 'warning', null, null],
    [null, 'warning', 'warning', 'warning', null],
    ['warning', 'warning', 'warning', 'warning', 'warning'],
    ['warning', 'warning', 'warning', 'warning', 'warning'],
    [null, 'warning', 'warning', 'warning', null],
    [null, null, 'warning', null, null],
  ],
  chat: [
    ['woodDark', 'woodDark', 'woodDark', 'woodDark', 'woodDark'],
    ['woodDark', null, null, null, 'woodDark'],
    ['woodDark', null, null, null, 'woodDark'],
    ['woodDark', null, null, null, 'woodDark'],
    [null, 'woodDark', null, null, 'woodDark'],
    [null, null, 'woodDark', 'woodDark', null],
  ],
  settings: [
    [null, 'woodDark', null, null, null],
    ['woodDark', null, 'woodDark', 'woodDark', 'woodDark'],
    [null, 'woodDark', null, null, null],
    ['woodDark', 'woodDark', 'woodDark', null, 'woodDark'],
    [null, null, null, 'woodDark', null],
    [null, 'woodDark', 'woodDark', null, 'woodDark'],
  ],
  search: [
    ['woodDark', 'woodDark', 'woodDark', 'woodDark', null],
    ['woodDark', null, null, 'woodDark', null],
    ['woodDark', null, null, 'woodDark', 'woodDark'],
    ['woodDark', 'woodDark', 'woodDark', 'woodDark', null],
    [null, null, 'woodDark', null, null],
    [null, 'woodDark', null, 'woodDark', null],
  ],
  plus: [
    [null, null, 'grass', null, null],
    [null, null, 'grass', null, null],
    ['grass', 'grass', 'grass', 'grass', 'grass'],
    [null, null, 'grass', null, null],
    [null, null, 'grass', null, null],
  ],
  close: [
    ['error', null, null, null, 'error'],
    [null, 'error', null, 'error', null],
    [null, null, 'error', null, null],
    [null, 'error', null, 'error', null],
    ['error', null, null, null, 'error'],
  ],
  check: [
    [null, null, null, null, 'grass'],
    [null, null, null, 'grass', null],
    ['grass', null, 'grass', null, null],
    [null, 'grass', null, null, null],
    [null, null, null, null, null],
  ],
  'arrow-left': [
    [null, null, 'woodDark', null, null],
    [null, 'woodDark', null, null, null],
    ['woodDark', 'woodDark', 'woodDark', 'woodDark', 'woodDark'],
    [null, 'woodDark', null, null, null],
    [null, null, 'woodDark', null, null],
  ],
  'arrow-right': [
    [null, null, 'woodDark', null, null],
    [null, null, null, 'woodDark', null],
    ['woodDark', 'woodDark', 'woodDark', 'woodDark', 'woodDark'],
    [null, null, null, 'woodDark', null],
    [null, null, 'woodDark', null, null],
  ],
  send: [
    ['wood', null, null, null, null],
    [null, 'wood', 'wood', null, null],
    [null, null, 'wood', 'wood', 'wood'],
    [null, 'wood', 'wood', null, null],
    ['wood', null, null, null, null],
  ],
  like: [
    [null, 'heart', null, 'heart', null],
    ['heart', 'heart', 'heart', 'heart', 'heart'],
    [null, 'heart', 'heart', 'heart', null],
    [null, null, 'heart', null, null],
    [null, null, null, null, null],
  ],

  // ── Interaction icons (5×5) ────────────────────────────
  food: [
    [null, 'warning', 'warning', 'warning', null],
    ['warning', null, null, null, 'warning'],
    ['warning', null, 'warning', null, 'warning'],
    ['warning', null, null, null, 'warning'],
    [null, 'warning', 'warning', 'warning', null],
  ],
  play: [
    [null, 'grass', null, null, null],
    [null, null, 'grass', null, null],
    [null, null, null, 'grass', null],
    ['grass', 'grass', 'grass', 'grass', 'grass'],
    [null, null, null, null, null],
  ],
  sleep: [
    ['sky', 'sky', 'sky', null, null],
    [null, null, null, 'sky', null],
    [null, null, null, null, 'sky'],
    ['sky', null, null, null, 'sky'],
    [null, 'sky', 'sky', 'sky', null],
  ],
  wash: [
    [null, 'skyLight', 'skyLight', 'skyLight', null],
    ['skyLight', 'sky', 'sky', 'sky', 'skyLight'],
    ['skyLight', 'sky', 'skyLight', 'sky', 'skyLight'],
    ['skyLight', 'sky', 'sky', 'sky', 'skyLight'],
    [null, 'skyLight', 'skyLight', 'skyLight', null],
  ],
  pet: [
    [null, 'brownDark', null, 'brownDark', null],
    ['brownDark', 'creamDark', 'brownDark', 'creamDark', 'brownDark'],
    ['brownDark', 'black', 'creamDark', 'black', 'brownDark'],
    [null, 'brownDark', 'creamDark', 'brownDark', null],
    [null, null, 'brownDark', null, null],
  ],

  // ── New icons for text replacement ─────────────────────────
  clock: [
    [null, 'woodDark', 'woodDark', 'woodDark', null],
    ['woodDark', null, null, 'woodDark', 'woodDark'],
    ['woodDark', null, 'woodDark', null, 'woodDark'],
    ['woodDark', null, null, null, 'woodDark'],
    [null, 'woodDark', 'woodDark', 'woodDark', null],
  ],
  users: [
    [null, 'brownDark', null, null, 'brownDark', null],
    ['brownDark', 'creamDark', 'brownDark', 'brownDark', 'creamDark', 'brownDark'],
    ['brownDark', 'black', 'creamDark', 'brownDark', 'black', 'creamDark'],
    [null, 'brownDark', 'creamDark', null, 'brownDark', 'creamDark'],
    [null, 'brownDark', 'brownDark', null, 'brownDark', 'brownDark'],
    [null, null, null, null, null, null],
  ],
  bell: [
    [null, null, 'warning', null, null],
    [null, 'warning', 'warning', 'warning', null],
    ['warning', 'warning', null, 'warning', 'warning'],
    ['warning', 'warning', 'warning', 'warning', 'warning'],
    [null, 'warning', 'warning', 'warning', null],
    [null, null, 'woodDark', null, null],
  ],
  photo: [
    ['woodDark', 'woodDark', 'woodDark', 'woodDark', 'woodDark'],
    ['woodDark', 'sky', 'sky', 'sky', 'woodDark'],
    ['woodDark', 'sky', 'warning', 'sky', 'woodDark'],
    ['woodDark', 'sky', 'sky', 'sky', 'woodDark'],
    ['woodDark', 'woodDark', 'woodDark', 'woodDark', 'woodDark'],
    [null, 'woodDark', null, 'woodDark', null],
  ],
  location: [
    [null, 'error', null, null, null],
    ['error', 'error', 'error', null, null],
    [null, 'error', null, 'error', null],
    [null, 'error', null, null, 'error'],
    [null, null, 'error', 'error', null],
  ],
  info: [
    [null, 'woodDark', 'woodDark', null, null],
    ['woodDark', null, 'woodDark', null, null],
    [null, 'woodDark', null, null, null],
    [null, 'woodDark', 'woodDark', null, null],
    [null, 'woodDark', 'woodDark', null, null],
  ],
  lock: [
    [null, 'woodDark', 'woodDark', 'woodDark', null],
    ['woodDark', 'warning', 'warning', 'warning', 'woodDark'],
    ['woodDark', 'warning', 'black', 'warning', 'woodDark'],
    ['woodDark', 'warning', 'warning', 'warning', 'woodDark'],
    ['woodDark', 'woodDark', 'woodDark', 'woodDark', 'woodDark'],
  ],
  user: [
    [null, 'brownDark', 'brownDark', null],
    ['brownDark', 'creamDark', 'creamDark', 'brownDark'],
    ['brownDark', 'black', 'black', 'brownDark'],
    [null, 'brownDark', 'brownDark', null],
    ['brownDark', 'creamDark', 'creamDark', 'brownDark'],
    [null, 'brownDark', 'brownDark', null],
  ],
  coin: [
    [null, null, 'warning', null, null],
    [null, 'warning', 'warning', 'warning', null],
    ['warning', 'warning', null, 'warning', 'warning'],
    [null, 'warning', 'warning', 'warning', null],
    [null, null, 'warning', null, null],
  ],
  help: [
    [null, 'woodDark', 'woodDark', null, null],
    ['woodDark', null, 'woodDark', null, null],
    [null, null, 'woodDark', null, null],
    [null, null, 'woodDark', null, null],
    [null, null, 'woodDark', null, null],
  ],
};

// Map icon names to their pixel sizes
const SIZES: Record<string, number> = {
  home: 8, park: 8, boarding: 8, profile: 8,
  heart: 6, 'heart-filled': 6, star: 6, chat: 6, settings: 6,
  search: 6, plus: 5, close: 5, check: 5, 'arrow-left': 5,
  'arrow-right': 5, send: 5, like: 5,
  food: 5, play: 5, sleep: 5, wash: 5, pet: 5,
  clock: 5, users: 6, bell: 6, photo: 6, location: 5,
  info: 5, lock: 5, user: 6, coin: 5, help: 5,
};

// Resolve named color to actual hex from theme
const PIXEL_PALETTE: Record<string, string> = {
  wood: colors.wood,
  woodDark: colors.woodDark,
  brownDark: colors.brownDark,
  grass: colors.grass,
  grassLight: '#A8D888',
  sky: colors.sky,
  skyLight: colors.skyLight || '#D8EFF8',
  creamDark: colors.creamDark,
  heart: colors.heart,
  warning: colors.warning,
  error: colors.error,
  black: '#3D302B',
  border: colors.border,
};

interface PixelIconProps {
  name: PixelIconName;
  size?: number;         // display size in dp (default: 32)
  pixelSize?: number;    // override pixel grid unit (default: 4dp per pixel)
  color?: string;        // tint for monochrome sprites (not yet implemented)
}

export const PixelIcon: React.FC<PixelIconProps> = ({
  name,
  size = 32,
  pixelSize = 4,
}) => {
  const sprite = SPRITES[name];
  if (!sprite) return null;

  const gridSize = SIZES[name] || 8;
  const cellSize = Math.max(1, Math.floor(size / gridSize));

  return (
    <View style={{ width: size, height: size, overflow: 'hidden' }}>
      {sprite.map((row, y) => (
        <View key={y} style={styles.row}>
          {row.map((cell, x) => (
            <View
              key={x}
              style={{
                width: cellSize,
                height: cellSize,
                backgroundColor: cell ? (PIXEL_PALETTE[cell] || cell) : 'transparent',
              }}
            />
          ))}
        </View>
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
  },
});
