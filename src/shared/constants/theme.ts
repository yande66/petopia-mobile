/**
 * PETOPIA Pixel Art Theme System
 * Base unit: 4px (pixel), UI grid: 16px
 */

export const PIXEL_UNIT = 4;

// ── Base 16-Color Palette (spec-defined) ─────────────────────
export const BASE_PALETTE_16 = [
  '#7ec04a', //  0: 亮草绿
  '#6ab03a', //  1: 标准草绿
  '#5aa02e', //  2: 深草绿
  '#4a8a20', //  3: 暗草绿
  '#8ab07a', //  4: 远山1
  '#7a9a6a', //  5: 远山2
  '#d4c0a0', //  6: 土路亮
  '#c4b090', //  7: 土路暗
  '#8a6a4a', //  8: 树干
  '#5a9a3a', //  9: 树叶主色
  '#7aba4a', // 10: 树叶亮色
  '#f0a060', // 11: 橘猫
  '#faf4ec', // 12: 白猫
  '#4a3a3a', // 13: 黑猫
  '#e0b060', // 14: 金毛犬
  '#e0c8a0', // 15: 垫子/木色
] as const;

// ── Accent Colors ─────────────────────────────────────────────
export const ACCENT_COLORS = {
  pinkFlower: '#f8a0b8',
  yellowFlower: '#f8d070',
  orangeFlower: '#f0c040',
  ballRed: '#e86040',
  windowBlue: '#80b8f0',
} as const;

// ── Lighting Colors ───────────────────────────────────────────
export const LIGHTING_COLORS = {
  lightSpot: '#FFFACD',
  shadow: 'rgba(0,0,0,0.18)',
  highlightWarm: 'rgba(255,255,200,0.08)',
} as const;

// ── Color Palette ────────────────────────────────────────────
export const colors = {
  // Primary warm tones
  cream: '#FFF8E7',
  creamDark: '#F5E6CC',
  creamDarker: '#E8D5B0',

  // Pastoral greens
  grass: '#7EC850',
  grassLight: '#A3D977',
  grassDark: '#5DA838',
  moss: '#6B8E4E',
  mossDark: '#4A6E2E',
  olive: '#8A9A5E',
  oliveDark: '#6B7A3E',
  oliveLight: '#AABA7E',
  sage: '#8FBC8F',

  // Wood & earth
  wood: '#C4956A',
  woodLight: '#D4AA80',
  woodDark: '#A0704A',
  earth: '#8B6914',
  earthLight: '#A6802A',
  terracotta: '#C07050',
  terracottaDark: '#A05038',
  terracottaLight: '#D89078',
  clay: '#B88060',
  clayLight: '#D0A080',
  parchment: '#F2E8D5',
  parchmentDark: '#D8CCA8',

  // Sky & water
  sky: '#87CEEB',
  skyLight: '#B8E4F0',
  skyDark: '#5BA3C0',
  water: '#5DADE2',
  waterDark: '#3D8EC0',

  // Warm accents
  pink: '#FFB6C1',
  pinkLight: '#FFD0D8',
  peach: '#FFDAB9',
  coral: '#FF8C69',
  rose: '#E8A0BF',
  blush: '#FFC8D0',
  apricot: '#FFC8A0',

  // Soft pastels
  lavender: '#C8C0E8',
  lavenderLight: '#E0DAF4',
  mint: '#B0E8D0',
  mintLight: '#D0F4E4',
  butter: '#FFF0C0',
  butterDark: '#F0DE88',

  // Atmosphere (tints for day/night overlays)
  dawnTint: '#FFD4B8',
  duskTint: '#FFB088',
  nightTint: '#283050',
  noonGlow: '#FFF8E0',

  // Neutrals
  white: '#FFFEF9',
  offWhite: '#FAF7F0',
  warmGray: '#C4B5A5',
  warmGrayDark: '#8A7B6B',
  brown: '#6B4F3A',
  brownDark: '#4A3528',

  // UI functional
  success: '#7EC850',
  warning: '#F0C040',
  error: '#E07060',
  info: '#87CEEB',
  heart: '#FF6B8A',
  star: '#FFC040',

  // Text
  textPrimary: '#4A3528',
  textSecondary: '#8A7B6B',
  textInverse: '#FFFEF9',
  textMuted: '#B5A595',

  // Card & surface
  surface: '#FFFEF9',
  surfaceAlt: '#FFF8F0',
  surfaceDark: '#F0E8D8',
  border: '#D5C5B0',
  borderLight: '#E8DDD0',

  // Pixel shadow (used for pixel-art style borders)
  shadow: '#4A352833',
  shadowDark: '#2A1A1044',

  // Toolbar
  toolbarBg: '#3a2a1a',
  toolbarBorder: '#5a4a30',
} as const;

// ── Typography ───────────────────────────────────────────────
export const typography = {
  fontFamily: {
    pixel: 'Zpix',
    pixelBold: 'Zpix-Bold',
    system: undefined, // fallback to system
  },
  fontSize: {
    xs: 10,
    sm: 12,
    base: 14,
    md: 16,
    lg: 20,
    xl: 24,
    xxl: 32,
    display: 40,
  },
  lineHeight: {
    tight: 1.2,
    normal: 1.5,
    relaxed: 1.8,
  },
} as const;

// ── Spacing (based on 4px/16px grid) ────────────────────────
export const spacing = {
  px: PIXEL_UNIT,           // 4
  xs: PIXEL_UNIT * 2,       // 8
  sm: PIXEL_UNIT * 3,       // 12
  md: PIXEL_UNIT * 4,       // 16
  lg: PIXEL_UNIT * 6,       // 24
  xl: PIXEL_UNIT * 8,       // 32
  xxl: PIXEL_UNIT * 12,     // 48
  section: PIXEL_UNIT * 16, // 64
} as const;

// ── Border Radius (pixel-stepped) ────────────────────────────
export const radii = {
  none: 0,
  pixel: 2,
  sm: PIXEL_UNIT,           // 4
  md: PIXEL_UNIT * 2,       // 8
  lg: PIXEL_UNIT * 3,       // 12
  xl: PIXEL_UNIT * 4,       // 16
  full: 999,
} as const;

// ── Shadows (pixel-art style: offset + darker color, no blur) ─
export const shadows = {
  none: {
    shadowColor: 'transparent',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0,
    shadowRadius: 0,
    elevation: 0,
  },
  pixel: {
    shadowColor: colors.shadow,
    shadowOffset: { width: PIXEL_UNIT, height: PIXEL_UNIT },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 4,
  },
  pixelLg: {
    shadowColor: colors.shadowDark,
    shadowOffset: { width: PIXEL_UNIT * 2, height: PIXEL_UNIT * 2 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 8,
  },
  // For pixel-art inset effect
  inset: {
    shadowColor: colors.creamDark,
    shadowOffset: { width: -2, height: -2 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 0,
  },
} as const;

// ── Component Tokens ─────────────────────────────────────────
export const tokens = {
  buttonHeight: PIXEL_UNIT * 12,  // 48
  inputHeight: PIXEL_UNIT * 12,   // 48
  iconSize: {
    sm: PIXEL_UNIT * 4,   // 16
    md: PIXEL_UNIT * 6,   // 24
    lg: PIXEL_UNIT * 8,   // 32
  },
  petSpriteSize: PIXEL_UNIT * 16, // 64
  tileSize: PIXEL_UNIT * 6,       // 24 (upgraded from 16)
  roomGridCols: 14,
  roomGridRows: 18,
  parkTileSize: PIXEL_UNIT * 6,   // 24
  parkGridCols: 24,
  parkGridRows: 16,
} as const;

// ── Personality Types (affects pet behavior) ──────────────────
export const PERSONALITY_TYPES = [
  { id: 'lively', label: '活泼', emoji: '活', color: '#FFC040', traits: { play: +0.3, idle: -0.2 } },
  { id: 'gentle', label: '温柔', emoji: '柔', color: '#FFB6C1', traits: { social: +0.3, play: -0.1 } },
  { id: 'lazy', label: '慵懒', emoji: '懒', color: '#A3D977', traits: { sleep: +0.3, play: -0.2 } },
  { id: 'curious', label: '好奇', emoji: '奇', color: '#87CEEB', traits: { explore: +0.3, idle: -0.1 } },
  { id: 'glutton', label: '贪吃', emoji: '吃', color: '#FF8C69', traits: { eat: +0.3, explore: -0.1 } },
  { id: 'timid', label: '胆小', emoji: '怯', color: '#C4B5A5', traits: { social: -0.3, hide: +0.3 } },
] as const;

export type PersonalityId = typeof PERSONALITY_TYPES[number]['id'];

// ── Pet Species ──────────────────────────────────────────────
export const PET_SPECIES = [
  { id: 'dog', label: '狗狗', emoji: '犬' },
  { id: 'cat', label: '猫咪', emoji: '猫' },
  { id: 'rabbit', label: '兔子', emoji: '兔' },
  { id: 'hamster', label: '仓鼠', emoji: '鼠' },
  { id: 'bird', label: '小鸟', emoji: '鸟' },
  { id: 'turtle', label: '乌龟', emoji: '龟' },
  { id: 'fish', label: '小鱼', emoji: '鱼' },
] as const;

// ── Room Items Catalog ───────────────────────────────────────
export const ROOM_ITEMS = {
  furniture: [
    { id: 'sofa', label: '沙发', cost: 100, size: [3, 1] },
    { id: 'bed', label: '小床', cost: 150, size: [3, 2] },
    { id: 'table', label: '桌子', cost: 80, size: [2, 2] },
    { id: 'chair', label: '椅子', cost: 50, size: [1, 1] },
    { id: 'bookshelf', label: '书架', cost: 120, size: [2, 3] },
  ],
  decor: [
    { id: 'rug', label: '地毯', cost: 60, size: [3, 2] },
    { id: 'plant', label: '盆栽', cost: 40, size: [1, 1] },
    { id: 'lamp', label: '落地灯', cost: 70, size: [1, 1] },
    { id: 'painting', label: '挂画', cost: 90, size: [2, 1] },
    { id: 'curtain', label: '窗帘', cost: 55, size: [2, 1] },
    { id: 'pet_bowl', label: '食盆', cost: 30, size: [1, 1] },
    { id: 'pet_toy', label: '玩具', cost: 35, size: [1, 1] },
    { id: 'pet_house', label: '宠物窝', cost: 100, size: [2, 2] },
  ],
  wallpaper: [
    { id: 'wall_default', label: '默认墙壁', cost: 0 },
    { id: 'wall_floral', label: '碎花壁纸', cost: 200 },
    { id: 'wall_wood', label: '木纹壁纸', cost: 180 },
    { id: 'wall_sky', label: '天空壁纸', cost: 220 },
    { id: 'wall_stripe', label: '条纹壁纸', cost: 160 },
  ],
  floor: [
    { id: 'floor_default', label: '默认地板', cost: 0 },
    { id: 'floor_wood', label: '木地板', cost: 200 },
    { id: 'floor_tile', label: '瓷砖', cost: 180 },
    { id: 'floor_grass', label: '草地毯', cost: 250 },
  ],
} as const;

// ── Interaction Types ────────────────────────────────────────
interface InteractionDef {
  id: string;
  label: string;
  emoji: string;
  energyCost: number;
  hungerGain?: number;
  moodGain?: number;
}

export const INTERACTION_TYPES: Record<string, InteractionDef> = {
  pet_pet: { id: 'pet_pet', label: '抚摸', emoji: '抚', energyCost: -5, moodGain: +10 },
  feed: { id: 'feed', label: '喂食', emoji: '食', energyCost: -5, hungerGain: +20 },
  play: { id: 'play', label: '玩耍', emoji: '玩', energyCost: -15, moodGain: +15 },
  sleep: { id: 'sleep', label: '睡觉', emoji: '眠', energyCost: +30, moodGain: +5 },
  clean: { id: 'clean', label: '清洁', emoji: '洗', energyCost: -5, moodGain: +5 },
  talk: { id: 'talk', label: '说话', emoji: '聊', energyCost: -2, moodGain: +8 },
};

export default { colors, typography, spacing, radii, shadows, tokens, PERSONALITY_TYPES, PET_SPECIES, ROOM_ITEMS, INTERACTION_TYPES };
