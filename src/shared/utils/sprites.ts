/**
 * Procedural pixel art sprite generation
 * Generates pet sprites, furniture, room elements at runtime
 * All sprites use a 16x16 or 24x24 base grid
 */

import {
  createEmptySprite,
  drawRect,
  drawCircle,
  drawPixel,
  drawLine,
  darkenColor,
  lightenColor,
  type PixelSprite,
} from './pixelRenderer';
import { colors } from '@shared/constants/theme';
import type { PetAvatarConfig } from '@shared/types';

// ── Base Palettes ────────────────────────────────────────────
const FUR_PALETTES: Record<string, string[]> = {
  brown: ['#C4956A', '#A0704A', '#8B5E3C', '#6B4528'],
  white: ['#FFFFFF', '#F0EDE8', '#E8E0D8', '#D5CCC0'],
  black: ['#4A4A4A', '#3A3A3A', '#2A2A2A', '#1A1A1A'],
  orange: ['#F0A050', '#E08840', '#C87030', '#A85820'],
  gray: ['#B0A898', '#988878', '#807060', '#685850'],
  golden: ['#E8C870', '#D4B050', '#C09840', '#A08030'],
  spotted: ['#FFFFFF', '#C4956A', '#8B5E3C', '#4A3528'],
  calico: ['#FFFFFF', '#F0A050', '#4A4A4A', '#C4956A'],
};

// ── Room Element Sprites ─────────────────────────────────────
export const generateWallTile = (wallpaperId: string): PixelSprite => {
  const sprite = createEmptySprite(8, 8);
  const wallpaperColors: Record<string, string[]> = {
    wall_default: ['#FFF8E7', '#FFF0D8'],
    wall_floral: ['#FFF0F0', '#FFE0E8', '#FFB6C1'],
    wall_wood: ['#C4956A', '#B8855A', '#A0704A'],
    wall_sky: ['#87CEEB', '#B8E4F0', '#FFFFFF'],
    wall_stripe: ['#F0F0E8', '#E8E0D0', '#F0F0E8', '#E8E0D0'],
  };

  const cols = wallpaperColors[wallpaperId] || wallpaperColors.wall_default;
  let result = sprite;
  result.palette = ['transparent', ...cols];

  // Simple repeating pattern
  for (let y = 0; y < 8; y++) {
    for (let x = 0; x < 8; x++) {
      const ci = wallpaperId === 'wall_stripe'
        ? (x % 4 < 2 ? 1 : 2)
        : (x + y) % 2 === 0 ? 1 : 2;
      result = drawPixel(result, x, y, ci);
    }
  }

  // Floral pattern accent
  if (wallpaperId === 'wall_floral') {
    result = drawPixel(result, 3, 3, 3);
    result = drawPixel(result, 4, 3, 3);
    result = drawPixel(result, 3, 4, 3);
    result = drawPixel(result, 4, 4, 3);
  }

  return result;
};

export const generateFloorTile = (floorId: string): PixelSprite => {
  const sprite = createEmptySprite(8, 8);
  const floorColors: Record<string, string[]> = {
    floor_default: ['#E8D5B0', '#DDC8A0', '#D4C090'],
    floor_wood: ['#C4956A', '#B8855A', '#A87848', '#9C6C40'],
    floor_tile: ['#E8E0D0', '#DDD5C5', '#D4C8B8'],
    floor_grass: ['#7EC850', '#6DB840', '#5DA838', '#4E9828'],
  };

  const cols = floorColors[floorId] || floorColors.floor_default;
  let result = sprite;
  result.palette = ['transparent', ...cols];

  for (let y = 0; y < 8; y++) {
    for (let x = 0; x < 8; x++) {
      if (floorId === 'floor_wood') {
        // Wood plank pattern
        result = drawPixel(result, x, y, y % 2 === 0 ? 1 : 2);
        if (x === 0 || x === 7) result = drawPixel(result, x, y, 3);
      } else if (floorId === 'floor_tile') {
        // Checkerboard
        result = drawPixel(result, x, y, (Math.floor(x / 2) + Math.floor(y / 2)) % 2 === 0 ? 1 : 2);
      } else if (floorId === 'floor_grass') {
        // Textured grass
        const r = (x * 7 + y * 13) % 3 + 1;
        result = drawPixel(result, x, y, r);
      } else {
        result = drawPixel(result, x, y, (x + y) % 3 === 0 ? 2 : 1);
      }
    }
  }

  return result;
};

// ── Furniture Sprites ────────────────────────────────────────
export const generateFurnitureSprite = (
  itemId: string,
): PixelSprite | null => {
  const size = 16;
  const sprite = createEmptySprite(size, size);

  switch (itemId) {
    case 'sofa': {
      let s = sprite;
      s.palette = ['transparent', '#D4886A', '#C07058', '#A05840', '#E8C8B0'];
      // Sofa body
      s = drawRect(s, 1, 8, 14, 4, 1);
      s = drawRect(s, 2, 7, 12, 1, 2); // seat top
      s = drawRect(s, 0, 4, 2, 4, 3); // left arm
      s = drawRect(s, 14, 4, 2, 4, 3); // right arm
      s = drawRect(s, 3, 10, 2, 3, 4); // cushion detail
      s = drawRect(s, 7, 10, 2, 3, 4);
      s = drawRect(s, 11, 10, 2, 3, 4);
      return s;
    }

    case 'bed': {
      let s = sprite;
      s.palette = ['transparent', '#D4B896', '#C4A886', '#B49876', '#FFF0E0', '#FFE0D0'];
      s = drawRect(s, 2, 7, 12, 5, 1);  // frame
      s = drawRect(s, 3, 5, 10, 2, 4);  // pillow
      s = drawRect(s, 3, 7, 10, 3, 5);  // blanket
      s = drawRect(s, 0, 8, 2, 3, 2);   // left leg
      s = drawRect(s, 14, 8, 2, 3, 2);  // right leg
      return s;
    }

    case 'table': {
      let s = sprite;
      s.palette = ['transparent', '#C4956A', '#B08050', '#A07040', '#8B5E3C'];
      s = drawRect(s, 1, 2, 14, 2, 1);  // top
      s = drawRect(s, 2, 4, 1, 8, 2);   // left leg
      s = drawRect(s, 13, 4, 1, 8, 2);  // right leg
      s = drawRect(s, 7, 4, 1, 8, 2);   // middle leg
      return s;
    }

    case 'plant': {
      let s = sprite;
      s.palette = ['transparent', '#7EC850', '#5DA838', '#8B6914', '#4E9020'];
      s = drawRect(s, 7, 10, 2, 5, 3);  // pot
      s = drawRect(s, 6, 12, 4, 1, darkenColor('#8B6914', 0.2)); // pot rim
      s = drawCircle(s, 8, 7, 4, 1, true);  // foliage
      s = drawCircle(s, 6, 8, 3, 2, true);
      s = drawCircle(s, 10, 8, 3, 4, true);
      s = drawPixel(s, 8, 9, 3);  // stem
      s = drawPixel(s, 8, 8, 3);
      return s;
    }

    case 'lamp': {
      let s = sprite;
      s.palette = ['transparent', '#D4AA80', '#C4956A', '#FFF8E0', '#FFF0C0'];
      s = drawRect(s, 7, 1, 2, 3, 1);   // shade top
      s = drawLine(s, 4, 3, 7, 1, 1);   // shade left
      s = drawLine(s, 12, 3, 9, 1, 1);  // shade right
      s = drawRect(s, 4, 3, 8, 4, 4);   // light
      s = drawPixel(s, 8, 7, 2);         // pole top
      s = drawPixel(s, 8, 8, 2);
      s = drawPixel(s, 8, 9, 2);
      s = drawPixel(s, 8, 10, 2);
      s = drawRect(s, 5, 10, 6, 2, 1);   // base
      return s;
    }

    case 'pet_bowl': {
      let s = sprite;
      s.palette = ['transparent', '#E07050', '#C05840', '#B8956A', '#A08050'];
      s = drawRect(s, 3, 10, 4, 2, 3);   // left bowl
      s = drawRect(s, 9, 10, 4, 2, 3);   // right bowl
      s = drawRect(s, 3, 9, 5, 1, 2);    // left rim
      s = drawRect(s, 9, 9, 5, 1, 2);    // right rim
      s = drawPixel(s, 5, 10, 4);        // food fill
      s = drawPixel(s, 5, 9, 4);
      s = drawPixel(s, 11, 10, 4);       // water fill
      return s;
    }

    case 'pet_toy': {
      let s = sprite;
      s.palette = ['transparent', '#FF6B8A', '#E05575', '#FFB6C1', '#C04060'];
      s = drawCircle(s, 8, 7, 5, 1, true);  // ball
      s = drawCircle(s, 7, 6, 2, 3, true);  // highlight
      s = drawLine(s, 6, 5, 5, 3, 2);       // star
      s = drawLine(s, 5, 5, 6, 3, 2);
      s = drawLine(s, 10, 5, 9, 3, 2);
      s = drawLine(s, 9, 5, 10, 3, 2);
      return s;
    }

    default:
      return null;
  }
};

// ── Pet Sprite Generation ────────────────────────────────────
const SPECIES_BASE_SHAPES: Record<string, (palette: string[]) => PixelSprite> = {
  dog: (pal) => {
    const s = createEmptySprite(24, 24);
    let sprite = s;
    sprite.palette = ['transparent', ...pal];
    // Body
    sprite = drawRect(sprite, 6, 10, 10, 7, 1);
    // Head
    sprite = drawRect(sprite, 4, 5, 8, 6, 1);
    // Snout
    sprite = drawRect(sprite, 3, 8, 4, 3, 2);
    sprite = drawPixel(sprite, 4, 7, 4); // nose
    // Eyes
    sprite = drawPixel(sprite, 6, 6, 5); // eye
    sprite = drawPixel(sprite, 9, 6, 5);
    // Ears
    sprite = drawRect(sprite, 4, 2, 3, 4, 1);   // left ear
    sprite = drawRect(sprite, 9, 2, 3, 4, 1);   // right ear
    sprite = drawPixel(sprite, 5, 4, 3);        // inner ear
    sprite = drawPixel(sprite, 10, 4, 3);
    // Legs
    sprite = drawRect(sprite, 7, 17, 2, 4, 1);
    sprite = drawRect(sprite, 11, 17, 2, 4, 1);
    sprite = drawRect(sprite, 7, 17, 2, 4, 1);
    sprite = drawRect(sprite, 13, 17, 2, 4, 1);
    // Tail
    sprite = drawRect(sprite, 17, 10, 2, 1, 1);
    sprite = drawPixel(sprite, 19, 9, 1);
    sprite = drawPixel(sprite, 20, 8, 1);
    return sprite;
  },

  cat: (pal) => {
    const s = createEmptySprite(24, 24);
    let sprite = s;
    sprite.palette = ['transparent', ...pal];
    // Body
    sprite = drawRect(sprite, 7, 11, 8, 6, 1);
    // Head (rounder)
    sprite = drawCircle(sprite, 10, 7, 5, 1, true);
    sprite = drawRect(sprite, 7, 5, 7, 1, 1); // fill top
    // Ears (pointy)
    sprite = drawPixel(sprite, 6, 3, 1);
    sprite = drawPixel(sprite, 7, 2, 1);
    sprite = drawPixel(sprite, 7, 3, 1);
    sprite = drawPixel(sprite, 13, 3, 1);
    sprite = drawPixel(sprite, 12, 2, 1);
    sprite = drawPixel(sprite, 12, 3, 1);
    // Inner ears
    sprite = drawPixel(sprite, 7, 4, 3);
    sprite = drawPixel(sprite, 12, 4, 3);
    // Eyes
    sprite = drawPixel(sprite, 8, 6, 5);
    sprite = drawPixel(sprite, 12, 6, 5);
    // Nose
    sprite = drawPixel(sprite, 10, 8, 4);
    // Whiskers
    sprite = drawPixel(sprite, 6, 8, 2);
    sprite = drawPixel(sprite, 14, 8, 2);
    sprite = drawPixel(sprite, 6, 9, 2);
    sprite = drawPixel(sprite, 14, 9, 2);
    // Legs
    sprite = drawRect(sprite, 8, 17, 2, 3, 1);
    sprite = drawRect(sprite, 12, 17, 2, 3, 1);
    // Tail
    sprite = drawRect(sprite, 16, 11, 1, 6, 1);
    sprite = drawPixel(sprite, 17, 10, 1);
    sprite = drawPixel(sprite, 17, 9, 1);
    return sprite;
  },

  rabbit: (pal) => {
    const s = createEmptySprite(24, 24);
    let sprite = s;
    sprite.palette = ['transparent', ...pal];
    // Body
    sprite = drawRect(sprite, 7, 12, 8, 5, 1);
    // Head
    sprite = drawCircle(sprite, 10, 8, 4, 1, true);
    // Long ears
    sprite = drawRect(sprite, 6, 0, 2, 5, 1);
    sprite = drawRect(sprite, 12, 0, 2, 5, 1);
    sprite = drawPixel(sprite, 7, 2, 3);
    sprite = drawPixel(sprite, 13, 2, 3);
    // Eyes
    sprite = drawPixel(sprite, 8, 7, 5);
    sprite = drawPixel(sprite, 11, 7, 5);
    // Nose
    sprite = drawPixel(sprite, 9, 10, 4);
    sprite = drawPixel(sprite, 10, 10, 4);
    // Tail (fluffy)
    sprite = drawCircle(sprite, 15, 14, 2, 2, true);
    return sprite;
  },

  hamster: (pal) => {
    const s = createEmptySprite(16, 16);
    let sprite = s;
    sprite.palette = ['transparent', ...pal];
    // Round body
    sprite = drawCircle(sprite, 7, 7, 6, 1, true);
    // Ears (tiny)
    sprite = drawPixel(sprite, 4, 2, 1);
    sprite = drawPixel(sprite, 10, 2, 1);
    sprite = drawPixel(sprite, 4, 3, 1);
    sprite = drawPixel(sprite, 10, 3, 1);
    // Eyes (beady)
    sprite = drawPixel(sprite, 5, 6, 5);
    sprite = drawPixel(sprite, 9, 6, 5);
    // Nose
    sprite = drawPixel(sprite, 7, 8, 4);
    // Cheek pouches
    sprite = drawPixel(sprite, 4, 8, 3);
    sprite = drawPixel(sprite, 10, 8, 3);
    return sprite;
  },

  bird: (pal) => {
    const s = createEmptySprite(16, 16);
    let sprite = s;
    sprite.palette = ['transparent', ...pal];
    // Body
    sprite = drawCircle(sprite, 7, 8, 5, 1, true);
    // Head
    sprite = drawCircle(sprite, 7, 4, 3, 1, true);
    // Beak
    sprite = drawPixel(sprite, 11, 4, 5);
    sprite = drawPixel(sprite, 12, 4, 5);
    // Eye
    sprite = drawPixel(sprite, 9, 3, 6);
    // Wing
    sprite = drawRect(sprite, 4, 7, 3, 4, 2);
    // Tail
    sprite = drawRect(sprite, 2, 10, 1, 4, 2);
    sprite = drawPixel(sprite, 1, 11, 2);
    return sprite;
  },

  turtle: (pal) => {
    const s = createEmptySprite(16, 16);
    let sprite = s;
    sprite.palette = ['transparent', ...pal];
    // Shell
    sprite = drawCircle(sprite, 7, 7, 5, 1, true);
    // Shell pattern
    sprite = drawRect(sprite, 5, 5, 5, 5, 2, false);
    sprite = drawPixel(sprite, 7, 7, 2);
    // Head
    sprite = drawRect(sprite, 9, 8, 3, 2, 3);
    sprite = drawPixel(sprite, 12, 8, 4);
    sprite = drawPixel(sprite, 12, 9, 4);
    // Legs
    sprite = drawRect(sprite, 4, 10, 2, 2, 3);
    sprite = drawRect(sprite, 10, 10, 2, 2, 3);
    return sprite;
  },
};

export const generatePetSprite = (
  species: string,
  config: PetAvatarConfig,
): PixelSprite => {
  const palette = FUR_PALETTES[config.color] || FUR_PALETTES.brown;
  const baseGenerator = SPECIES_BASE_SHAPES[species];
  if (!baseGenerator) return createEmptySprite(16, 16);

  let sprite = baseGenerator(palette);

  // Apply pattern
  if (config.pattern === 'spotted') {
    sprite.palette = ['transparent', ...FUR_PALETTES.spotted];
    const spots = [
      [9, 10], [12, 12], [6, 13], [10, 14],
      [5, 9], [13, 9],
    ];
    spots.forEach(([sx, sy]) => { sprite = drawPixel(sprite, sx, sy, 2); });
  } else if (config.pattern === 'striped') {
    for (let y = 10; y < 17; y += 2) {
      sprite = drawLine(sprite, 8, y, 14, y, 2);
    }
  }

  // Apply accessory
  if (config.accessory === 'bow') {
    sprite = drawPixel(sprite, 5, 4, 5);
    sprite = drawPixel(sprite, 6, 3, 5);
    sprite = drawPixel(sprite, 6, 4, 5);
    sprite.palette.push('#FF6B8A');
    sprite = { ...sprite, pixels: sprite.pixels.map(r => [...r]) };
    sprite = drawPixel(sprite, 5, 4, sprite.palette.length - 1);
  } else if (config.accessory === 'collar') {
    sprite.palette.push('#E07050');
    sprite = drawLine(sprite, 5, 11, 12, 11, sprite.palette.length - 1);
  }

  // Different eye shapes
  sprite.palette.push('#1A1A1A'); // eye color index 5
  sprite.palette.push('#FFFFFF'); // eye white index 6
  if (config.eyes === 'big') {
    sprite = drawPixel(sprite, 8, 6, 6);
    sprite = drawPixel(sprite, 10, 6, 6);
  }

  // Different ear shapes
  if (config.ears === 'floppy' && species === 'dog') {
    sprite = drawRect(sprite, 4, 2, 2, 6, 1);
    sprite = drawRect(sprite, 10, 2, 2, 6, 1);
  }

  return sprite;
};

// ── Animation Frames ─────────────────────────────────────────
export interface PetAnimationSet {
  idle: PixelSprite[];
  walk: PixelSprite[];
  eat: PixelSprite[];
  sleep: PixelSprite[];
  play: PixelSprite[];
  happy: PixelSprite[];
}

export const generatePetAnimations = (
  baseSprite: PixelSprite,
  species: string,
): PetAnimationSet => {
  const w = baseSprite.width;
  const h = baseSprite.height;

  // Idle: gentle bobbing (2 frames)
  const idleFrames: PixelSprite[] = [
    baseSprite,
    { ...baseSprite, pixels: baseSprite.pixels.map((r, i) =>
      i < h - 1 ? baseSprite.pixels[i + 1] : r
    )},
  ];

  // Walk: horizontal shift + leg movement (4 frames)
  const walkFrames: PixelSprite[] = [];
  for (let f = 0; f < 4; f++) {
    let frame = { ...baseSprite, pixels: baseSprite.pixels.map(r => [...r]) };
    const shift = f % 2 === 0 ? 1 : -1;
    // Shift body left/right
    if (shift > 0) {
      for (let y = 0; y < h; y++) {
        for (let x = w - 1; x > 0; x--) {
          frame.pixels[y][x] = frame.pixels[y][x - 1];
        }
        frame.pixels[y][0] = 0;
      }
    }
    walkFrames.push(frame);
  }

  // Sleep: closed eyes, lowered body (1 frame with Zzz)
  let sleepFrame = { ...baseSprite, pixels: baseSprite.pixels.map(r => [...r]) };
  // Remove eyes (replace with body color)
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if (sleepFrame.pixels[y][x] === 5) { // eye color index
        sleepFrame.pixels[y][x] = 1; // body color
      }
    }
  }
  // Add Zzz
  sleepFrame.palette = [...sleepFrame.palette, '#A0D0F0'];
  const zColor = sleepFrame.palette.length - 1;
  sleepFrame = drawPixel(sleepFrame, w - 1, 0, zColor);
  sleepFrame = drawPixel(sleepFrame, w - 2, 1, zColor);

  // Eat: head bobbing down (2 frames)
  const eatFrames: PixelSprite[] = [
    baseSprite,
    { ...baseSprite, pixels: baseSprite.pixels.map((r, i) =>
      i >= 2 ? baseSprite.pixels[i - 2] : Array(w).fill(0)
    )},
  ];

  // Play: excited jump (2 frames)
  const playFrames: PixelSprite[] = [
    baseSprite,
    { ...baseSprite, pixels: [
      ...Array(3).fill(Array(w).fill(0)),
      ...baseSprite.pixels.slice(0, h - 3),
    ]},
  ];

  // Happy: sparkle effect
  let happySprite = { ...baseSprite, pixels: baseSprite.pixels.map(r => [...r]) };
  happySprite.palette = [...happySprite.palette, '#FFE040'];
  const sparkleColor = happySprite.palette.length - 1;
  happySprite = drawPixel(happySprite, Math.floor(w / 4), 1, sparkleColor);
  happySprite = drawPixel(happySprite, Math.floor(3 * w / 4), 1, sparkleColor);

  return {
    idle: idleFrames,
    walk: walkFrames,
    eat: eatFrames,
    sleep: [sleepFrame],
    play: playFrames,
    happy: [happySprite],
  };
};

// ── Room Background Generation ───────────────────────────────
export const generateRoomTileMap = (
  width: number,
  height: number,
  wallpaper: string,
  floor: string,
): { wallpaper: PixelSprite; floor: PixelSprite; wallTile: PixelSprite; floorTile: PixelSprite } => ({
  wallpaper: generateWallTile(wallpaper),
  floor: generateFloorTile(floor),
  wallTile: generateWallTile(wallpaper),
  floorTile: generateFloorTile(floor),
});
