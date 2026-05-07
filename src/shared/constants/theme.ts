/**
 * PETOPIA Pixel Art Theme System
 * Base unit: 4px (pixel), UI grid: 16px
 */

export const PIXEL_UNIT = 4;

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
  sage: '#8FBC8F',

  // Wood & earth
  wood: '#C4956A',
  woodLight: '#D4AA80',
  woodDark: '#A0704A',
  earth: '#8B6914',
  earthLight: '#A6802A',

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
  tileSize: PIXEL_UNIT * 4,       // 16
  roomGrid: 16, // 16x16 tiles
} as const;

// ── Personality Types (affects pet behavior) ──────────────────
export const PERSONALITY_TYPES = [
  { id: 'lively', label: '活泼', emoji: '⚡', color: '#FFC040', traits: { play: +0.3, idle: -0.2 } },
  { id: 'gentle', label: '温柔', emoji: '💕', color: '#FFB6C1', traits: { social: +0.3, play: -0.1 } },
  { id: 'lazy', label: '慵懒', emoji: '😴', color: '#A3D977', traits: { sleep: +0.3, play: -0.2 } },
  { id: 'curious', label: '好奇', emoji: '🔍', color: '#87CEEB', traits: { explore: +0.3, idle: -0.1 } },
  { id: 'glutton', label: '贪吃', emoji: '🍖', color: '#FF8C69', traits: { eat: +0.3, explore: -0.1 } },
  { id: 'timid', label: '胆小', emoji: '🫣', color: '#C4B5A5', traits: { social: -0.3, hide: +0.3 } },
] as const;

export type PersonalityId = typeof PERSONALITY_TYPES[number]['id'];

// ── Pet Species ──────────────────────────────────────────────
export const PET_SPECIES = [
  { id: 'dog', label: '狗狗', emoji: '🐕' },
  { id: 'cat', label: '猫咪', emoji: '🐈' },
  { id: 'rabbit', label: '兔子', emoji: '🐇' },
  { id: 'hamster', label: '仓鼠', emoji: '🐹' },
  { id: 'bird', label: '小鸟', emoji: '🐦' },
  { id: 'turtle', label: '乌龟', emoji: '🐢' },
  { id: 'fish', label: '小鱼', emoji: '🐟' },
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
export const INTERACTION_TYPES = {
  pet_pet: { id: 'pet_pet', label: '抚摸', emoji: '✋', energyCost: -5, moodGain: +10 },
  feed: { id: 'feed', label: '喂食', emoji: '🍖', energyCost: -5, hungerGain: +20 },
  play: { id: 'play', label: '玩耍', emoji: '🎾', energyCost: -15, moodGain: +15 },
  sleep: { id: 'sleep', label: '睡觉', emoji: '💤', energyCost: +30, moodGain: +5 },
  clean: { id: 'clean', label: '清洁', emoji: '🛁', energyCost: -5, moodGain: +5 },
  talk: { id: 'talk', label: '说话', emoji: '💬', energyCost: -2, moodGain: +8 },
} as const;

export default { colors, typography, spacing, radii, shadows, tokens, PERSONALITY_TYPES, PET_SPECIES, ROOM_ITEMS, INTERACTION_TYPES };
