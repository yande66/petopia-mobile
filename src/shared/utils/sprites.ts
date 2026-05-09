/**
 * Procedural pixel art sprite generation
 * Phase A3: Enhanced 14-color palette + 12 fur palettes
 *
 * Palette (14 colors per species):
 *   0=transparent  1=body      2=bodyDark   3=bodyLight  4=eyeDark
 *   5=eyeWhite     6=nose      7=innerEar   8=belly      9=pattern
 *  10=highlight  11=shadow   12=outline   13=specular
 */

import {
  createEmptySprite,
  drawRect,
  drawCircle,
  drawPixel,
  drawLine,
  darkenColor,
  lightenColor,
  drawDitherRect,
  drawNoiseGrain,
  drawFloydDither,
  drawOrganicTexture,
  applyDepthShading,
  applyEdgeHighlight,
  type PixelSprite,
} from './pixelRenderer';
import { colors, BASE_PALETTE_16 } from '@shared/constants/theme';
import type { PetAvatarConfig, AvatarConfig, FrameTransform, AnimationSpec, SpeciesAnimationSet, SpeciesDimensions } from '@shared/types';
import { SPECIES_DIMENSIONS } from '@shared/types';

// Sprite cache — avoids regenerating identical sprites
const spriteCache = new Map<string, PixelSprite>();
const spriteCache48 = new Map<string, PixelSprite>();
const MAX_CACHE_SIZE = 500;

const cacheKey = (species: string, config: PetAvatarConfig): string =>
  `${species}|${config.color}|${config.pattern}|${config.bodyShape}|${config.eyes}|${config.ears}|${config.tail}|${config.accessory}`;

// ═══════════════════════════════════════════════════════════════
// Palette Helpers
// ═══════════════════════════════════════════════════════════════

const makePalette = (fur: string[]): string[] => [
  'transparent',        // 0
  fur[0],               // 1 = body
  fur[1],               // 2 = bodyDark
  fur[2],               // 3 = bodyLight
  '#1A1A1A',            // 4 = eyeDark
  '#FFFFFF',            // 5 = eyeWhite
  '#FF9999',            // 6 = nose
  '#FFB0B0',            // 7 = innerEar
  fur[3] ?? fur[1],     // 8 = belly (accent)
  fur[4] ?? fur[0],     // 9 = pattern
  fur[5] ?? '#FFFBE8',  // 10 = highlight (warm light)
  fur[6] ?? fur[1],     // 11 = shadow (darker variant)
  '#3A2A1A',            // 12 = outline (deep brown)
  '#FFFFFF',            // 13 = specular (white shine)
];

// 12 fur palettes — each is [body, bodyDark, bodyLight, belly, pattern?, highlight?, shadow?]
const FUR_PALETTES: Record<string, string[]> = {
  brown:     ['#C8956E', '#A0724E', '#D8B090', '#E8CCB4', '#8B5E3A'],
  white:     ['#faf4ec', '#e0d8d0', '#ffffff', '#FFFAF4', '#E8DDD4'],
  black:     ['#4a3a3a', '#2a1a1a', '#6a5a5a', '#5a4a4a', '#3A3A3A'],
  orange:    ['#f0a060', '#d07030', '#fcd8c0', '#FCD8A8', '#C07038'],
  gray:      ['#B8AFA0', '#A09888', '#CEC6B8', '#DED8CC', '#908878'],
  golden:    ['#e0b060', '#b88030', '#f8e0c0', '#FAECA8', '#C8A048'],
  spotted:   ['#faf4ec', '#e0d8d0', '#ffffff', '#C8956E', '#A0724E'],
  calico:    ['#faf4ec', '#e0d8d0', '#ffffff', '#f0a060', '#d07030'],
  olive:     ['#A0B078', '#809058', '#C0D098', '#8A9A5E', '#687840'],
  terracotta: ['#C07050', '#A05038', '#D89078', '#E0A888', '#884028'],
  cream:     ['#F5E6CC', '#E8D5B0', '#FFF8E7', '#FFFAF0', '#D8C498'],
  slate:     ['#8898A0', '#687880', '#A8B8C0', '#B8C8D0', '#586870'],
};

// ═══════════════════════════════════════════════════════════════
// 32×32 Species Generators  (conceptual body-part layers)
// ═══════════════════════════════════════════════════════════════

const generateDog32 = (pal: string[]): PixelSprite => {
  const s = createEmptySprite(32, 32);
  let sp = s;
  sp.palette = pal;
  // Shadow
  sp = drawRect(sp, 10, 27, 12, 3, 11);
  // Back legs (darker, behind body)
  sp = drawRect(sp, 9, 20, 4, 9, 2);
  sp = drawRect(sp, 18, 20, 4, 9, 2);
  // Tail (upward curve behind body)
  sp = drawRect(sp, 2, 15, 5, 3, 2);
  sp = drawPixel(sp, 2, 14, 2); sp = drawPixel(sp, 1, 13, 2);
  // Body main
  sp = drawRect(sp, 8, 12, 16, 10, 1);
  sp = drawRect(sp, 7, 13, 18, 8, 1);
  // Belly lighter area
  sp = drawRect(sp, 10, 16, 12, 5, 8);
  sp = drawFloydDither(sp, 10, 16, 12, 4, 8, 1, 0.45);
  // Chest white
  sp = drawRect(sp, 11, 12, 6, 3, 8);
  // Front legs (lighter, in front)
  sp = drawRect(sp, 11, 21, 4, 9, 1);
  sp = drawRect(sp, 17, 21, 4, 9, 1);
  // Paws
  sp = drawRect(sp, 10, 28, 5, 2, 3); sp = drawRect(sp, 16, 28, 5, 2, 3);
  sp = drawPixel(sp, 11, 28, 1); sp = drawPixel(sp, 17, 28, 1);
  // Head
  sp = drawRect(sp, 9, 2, 14, 10, 1);
  sp = drawRect(sp, 8, 4, 16, 7, 1);
  sp = drawRect(sp, 10, 3, 12, 9, 3);
  // Snout (protruding forward-right)
  sp = drawRect(sp, 15, 8, 8, 5, 2);
  sp = drawRect(sp, 16, 7, 6, 6, 3);
  sp = drawPixel(sp, 22, 9, 6); // nose
  sp = drawPixel(sp, 22, 8, 3);
  // Eyes
  sp = drawRect(sp, 11, 5, 3, 3, 5); sp = drawRect(sp, 17, 5, 3, 3, 5);
  sp = drawPixel(sp, 11, 4, 4); sp = drawPixel(sp, 17, 4, 4);
  sp = drawPixel(sp, 10, 5, 5); sp = drawPixel(sp, 16, 5, 5); // shine
  // Mouth
  sp = drawPixel(sp, 20, 11, 4); sp = drawPixel(sp, 19, 10, 4);
  // Ears (floppy)
  sp = drawRect(sp, 6, 0, 5, 7, 1); sp = drawRect(sp, 7, 1, 3, 5, 7);
  sp = drawRect(sp, 17, 0, 5, 7, 1); sp = drawRect(sp, 18, 1, 3, 5, 7);
  return sp;
};

const generateCat32 = (pal: string[]): PixelSprite => {
  const s = createEmptySprite(32, 32);
  let sp = s;
  sp.palette = pal;
  // Shadow
  sp = drawRect(sp, 10, 26, 12, 2, 11);
  // Back legs
  sp = drawRect(sp, 9, 19, 3, 9, 2);
  sp = drawRect(sp, 17, 19, 3, 9, 2);
  // Tail (long curved, behind body)
  sp = drawLine(sp, 23, 20, 26, 14, 2);
  sp = drawLine(sp, 26, 14, 28, 12, 1);
  // Body (slender)
  sp = drawRect(sp, 8, 13, 14, 9, 1);
  sp = drawRect(sp, 9, 12, 12, 10, 1);
  // Belly lighter
  sp = drawRect(sp, 10, 16, 10, 5, 8);
  sp = drawFloydDither(sp, 10, 15, 10, 6, 8, 1, 0.5);
  // Front legs
  sp = drawRect(sp, 11, 21, 3, 8, 1);
  sp = drawRect(sp, 16, 21, 3, 8, 1);
  // Paws
  sp = drawRect(sp, 10, 28, 4, 2, 3); sp = drawRect(sp, 15, 28, 4, 2, 3);
  // Head (round)
  sp = drawRect(sp, 9, 2, 13, 9, 1);
  sp = drawRect(sp, 8, 4, 15, 6, 1);
  sp = drawRect(sp, 10, 3, 11, 8, 3);
  // Ears (pointed, triangular)
  sp = drawRect(sp, 7, 0, 4, 6, 1); sp = drawRect(sp, 8, 1, 2, 4, 7);
  sp = drawRect(sp, 18, 0, 4, 6, 1); sp = drawRect(sp, 19, 1, 2, 4, 7);
  // Eyes (almond shape, 3×3 with pupil slit)
  sp = drawRect(sp, 9, 6, 3, 3, 5); sp = drawRect(sp, 16, 6, 3, 3, 5);
  sp = drawPixel(sp, 10, 6, 4); sp = drawPixel(sp, 17, 6, 4);
  sp = drawPixel(sp, 10, 5, 5); sp = drawPixel(sp, 17, 5, 5); // shine
  // Nose (small triangle)
  sp = drawPixel(sp, 13, 9, 6); sp = drawPixel(sp, 14, 9, 6);
  sp = drawPixel(sp, 13, 10, 6);
  // Mouth
  sp = drawPixel(sp, 11, 10, 4); sp = drawPixel(sp, 15, 10, 4);
  // Whiskers (4 per side, as lines)
  for (let w = 0; w < 4; w++) {
    sp = drawLine(sp, 6, 7 + w, 2, 6 + w, 12);
    sp = drawLine(sp, 22, 7 + w, 26, 6 + w, 12);
  }
  return sp;
};

const generateRabbit32 = (pal: string[]): PixelSprite => {
  const s = createEmptySprite(32, 32);
  let sp = s;
  sp.palette = pal;
  // Body (pear-shaped: wider at bottom)
  sp = drawRect(sp, 9, 14, 12, 7, 1);
  sp = drawRect(sp, 10, 13, 10, 9, 1);
  sp = drawRect(sp, 8, 17, 14, 5, 1);
  // Dither body for fur texture
  sp = drawDitherRect(sp, 10, 14, 10, 6, 1, 3, 5);
  // Belly
  sp = drawRect(sp, 11, 16, 8, 5, 8);
  sp = drawDitherRect(sp, 11, 17, 8, 4, 8, 3, 4);
  // Head (round)
  sp = drawCircle(sp, 14, 9, 5, 1, true);
  sp = drawRect(sp, 10, 7, 8, 5, 1);
  sp = drawDitherRect(sp, 11, 7, 6, 3, 1, 3, 4);
  // Extra-long ears (signature rabbit feature, wider at base)
  sp = drawRect(sp, 9, 0, 3, 10, 1);
  sp = drawRect(sp, 10, 1, 2, 9, 7); // inner ear
  sp = drawPixel(sp, 10, 2, 6); // ear vein
  sp = drawRect(sp, 17, 0, 3, 10, 1);
  sp = drawRect(sp, 18, 1, 2, 9, 7);
  sp = drawPixel(sp, 18, 2, 6);
  // Eyes (large, expressive)
  sp = drawRect(sp, 11, 8, 2, 2, 5);
  sp = drawRect(sp, 16, 8, 2, 2, 5);
  sp = drawPixel(sp, 11, 8, 4);
  sp = drawPixel(sp, 17, 8, 4);
  sp = drawPixel(sp, 12, 7, 5); // eye shine
  sp = drawPixel(sp, 16, 7, 5);
  // Nose
  sp = drawPixel(sp, 13, 11, 6);
  sp = drawPixel(sp, 14, 11, 6);
  // Cheeks (fluffy)
  sp = drawPixel(sp, 10, 10, 3);
  sp = drawPixel(sp, 18, 10, 3);
  sp = drawPixel(sp, 9, 11, 3);
  sp = drawPixel(sp, 19, 11, 3);
  // Strong hind legs with muscle definition
  sp = drawRect(sp, 7, 19, 4, 8, 1);
  sp = drawRect(sp, 18, 19, 4, 8, 1);
  sp = drawDitherRect(sp, 7, 20, 4, 6, 1, 2, 5);
  sp = drawDitherRect(sp, 18, 20, 4, 6, 1, 2, 5);
  sp = drawRect(sp, 6, 27, 5, 3, 2);
  sp = drawRect(sp, 18, 27, 5, 3, 2);
  sp = drawPixel(sp, 7, 27, 3); // foot highlight
  sp = drawPixel(sp, 21, 27, 3);
  // Small front paws
  sp = drawRect(sp, 11, 22, 2, 3, 1);
  sp = drawRect(sp, 16, 22, 2, 3, 1);
  sp = drawPixel(sp, 12, 23, 3);
  sp = drawPixel(sp, 17, 23, 3);
  // Fluffy round tail (white pompom)
  sp = drawCircle(sp, 22, 18, 3, 3, true);
  sp = drawPixel(sp, 22, 17, 5); // tail highlight
  // Whiskers (small)
  sp = drawPixel(sp, 8, 10, 2);
  sp = drawPixel(sp, 20, 10, 2);
  // Rim light
  sp = drawPixel(sp, 11, 13, 3);
  sp = drawPixel(sp, 19, 15, 3);
  return sp;
};

const generateHamster32 = (pal: string[]): PixelSprite => {
  const s = createEmptySprite(32, 32);
  let sp = s;
  sp.palette = pal;
  // Large round body
  sp = drawCircle(sp, 15, 14, 9, 1, true);
  sp = drawRect(sp, 7, 8, 16, 14, 1);
  // Dither body for fur
  sp = drawDitherRect(sp, 8, 10, 14, 10, 1, 3, 4);
  // Belly (lighter center, dithered edge)
  sp = drawCircle(sp, 15, 15, 5, 8, true);
  sp = drawDitherRect(sp, 11, 13, 8, 6, 8, 3, 3);
  // Head area
  sp = drawCircle(sp, 15, 9, 5, 1, true);
  sp = drawDitherRect(sp, 12, 7, 6, 4, 1, 3, 3);
  // Small round ears with pink interior
  sp = drawCircle(sp, 10, 6, 3, 1, true);
  sp = drawCircle(sp, 10, 6, 2, 7, true);
  sp = drawCircle(sp, 20, 6, 3, 1, true);
  sp = drawCircle(sp, 20, 6, 2, 7, true);
  // Beady eyes
  sp = drawRect(sp, 12, 9, 2, 2, 4);
  sp = drawRect(sp, 17, 9, 2, 2, 4);
  sp = drawPixel(sp, 12, 9, 5); // eye shine
  sp = drawPixel(sp, 17, 9, 5);
  // Nose (tiny pink)
  sp = drawPixel(sp, 14, 11, 6);
  sp = drawPixel(sp, 15, 11, 6);
  // Cheek pouches (plump, lighter)
  sp = drawRect(sp, 9, 12, 3, 2, 3);
  sp = drawRect(sp, 19, 12, 3, 2, 3);
  sp = drawPixel(sp, 10, 12, 8); // pouch highlight
  sp = drawPixel(sp, 20, 12, 8);
  // Mouth
  sp = drawPixel(sp, 14, 13, 4);
  sp = drawPixel(sp, 16, 13, 4);
  // Tiny paws
  sp = drawRect(sp, 9, 22, 3, 2, 1);
  sp = drawRect(sp, 19, 22, 3, 2, 1);
  sp = drawRect(sp, 12, 23, 5, 2, 2);
  sp = drawPixel(sp, 13, 22, 3); // paw detail
  sp = drawPixel(sp, 20, 22, 3);
  // Rim light on body edge
  sp = drawPixel(sp, 8, 12, 3);
  sp = drawPixel(sp, 22, 13, 3);
  return sp;
};

const generateBird32 = (pal: string[]): PixelSprite => {
  const s = createEmptySprite(32, 32);
  let sp = s;
  sp.palette = pal;
  // Body (teardrop shape)
  sp = drawCircle(sp, 14, 13, 6, 1, true);
  sp = drawRect(sp, 9, 10, 10, 8, 1);
  sp = drawRect(sp, 11, 8, 6, 10, 1);
  // Dither body for feather texture
  sp = drawDitherRect(sp, 10, 10, 8, 6, 1, 3, 5);
  // Belly/chest
  sp = drawCircle(sp, 14, 14, 4, 8, true);
  sp = drawDitherRect(sp, 12, 14, 4, 3, 8, 3, 3);
  // Head
  sp = drawCircle(sp, 14, 8, 4, 1, true);
  sp = drawPixel(sp, 14, 5, 3); // head highlight
  // Eyes (side-mounted, large relative to head)
  sp = drawRect(sp, 15, 7, 2, 2, 5);
  sp = drawPixel(sp, 16, 7, 4); // pupil
  sp = drawPixel(sp, 16, 6, 5); // eye shine
  // Beak (pointed triangle)
  sp = drawPixel(sp, 18, 8, 4);
  sp = drawPixel(sp, 19, 8, 4);
  sp = drawPixel(sp, 19, 9, 4);
  sp = drawPixel(sp, 20, 9, 4);
  // Wing (folded with feather detail)
  sp = drawRect(sp, 6, 11, 4, 6, 2);
  sp = drawRect(sp, 7, 10, 2, 7, 2);
  sp = drawDitherRect(sp, 7, 11, 2, 5, 2, 3, 5);
  sp = drawPixel(sp, 7, 14, 3); // wing highlight
  sp = drawPixel(sp, 8, 12, 3);
  // Tail feathers (fan shape)
  sp = drawRect(sp, 2, 14, 6, 1, 2);
  sp = drawRect(sp, 3, 15, 5, 1, 2);
  sp = drawRect(sp, 1, 13, 3, 1, 2);
  sp = drawPixel(sp, 0, 12, 2);
  sp = drawPixel(sp, 0, 14, 3);
  sp = drawPixel(sp, 2, 13, 3); // tail highlight
  // Legs (thin, defined)
  sp = drawRect(sp, 11, 21, 1, 5, 6);
  sp = drawRect(sp, 16, 21, 1, 5, 6);
  // Feet (claws)
  sp = drawPixel(sp, 10, 26, 4);
  sp = drawPixel(sp, 11, 26, 4);
  sp = drawPixel(sp, 12, 26, 4);
  sp = drawPixel(sp, 15, 26, 4);
  sp = drawPixel(sp, 16, 26, 4);
  sp = drawPixel(sp, 17, 26, 4);
  return sp;
};

const generateTurtle32 = (pal: string[]): PixelSprite => {
  const s = createEmptySprite(32, 32);
  let sp = s;
  sp.palette = pal;
  // Shell (large dome with dithering for scute texture)
  sp = drawCircle(sp, 15, 13, 8, 1, true);
  sp = drawRect(sp, 8, 9, 14, 9, 1);
  sp = drawDitherRect(sp, 9, 10, 12, 7, 1, 3, 4);
  // Shell top ridge (rim light)
  sp = drawLine(sp, 10, 9, 20, 9, 3);
  sp = drawPixel(sp, 11, 9, 8);
  // Shell pattern (hex grid with highlights)
  sp = drawLine(sp, 12, 9, 12, 17, 2);
  sp = drawLine(sp, 18, 9, 18, 17, 2);
  sp = drawLine(sp, 8, 13, 22, 13, 2);
  sp = drawPixel(sp, 12, 13, 3); // intersection highlight
  sp = drawPixel(sp, 18, 13, 3);
  // Shell rim
  sp = drawRect(sp, 7, 17, 16, 2, 2);
  sp = drawRect(sp, 8, 18, 14, 2, 2);
  sp = drawDitherRect(sp, 8, 17, 14, 2, 2, 3, 4);
  // Head (protruding, with skin detail)
  sp = drawRect(sp, 19, 14, 5, 3, 3);
  sp = drawRect(sp, 20, 13, 4, 1, 3);
  sp = drawDitherRect(sp, 19, 14, 4, 2, 3, 8, 3);
  sp = drawPixel(sp, 21, 14, 4); // eye
  sp = drawPixel(sp, 22, 14, 4);
  sp = drawPixel(sp, 21, 14, 5); // eye shine
  // Mouth
  sp = drawPixel(sp, 23, 16, 4);
  // Front legs with toe detail
  sp = drawRect(sp, 16, 19, 3, 3, 1);
  sp = drawRect(sp, 15, 20, 1, 2, 3);
  sp = drawPixel(sp, 16, 21, 2);
  sp = drawRect(sp, 5, 19, 3, 3, 1);
  sp = drawRect(sp, 4, 20, 1, 2, 3);
  sp = drawPixel(sp, 5, 21, 2);
  // Back legs
  sp = drawRect(sp, 11, 20, 3, 2, 1);
  sp = drawRect(sp, 10, 21, 1, 2, 3);
  sp = drawRect(sp, 1, 21, 2, 2, 1);
  // Claws
  sp = drawPixel(sp, 15, 22, 4);
  sp = drawPixel(sp, 17, 22, 4);
  sp = drawPixel(sp, 4, 22, 4);
  sp = drawPixel(sp, 6, 22, 4);
  // Tail stub
  sp = drawPixel(sp, 6, 17, 3);
  sp = drawPixel(sp, 7, 17, 3);
  // Shell pattern dots
  sp = drawPixel(sp, 10, 11, 9);
  sp = drawPixel(sp, 20, 11, 9);
  sp = drawPixel(sp, 15, 11, 9);
  return sp;
};

const generateFish32 = (pal: string[]): PixelSprite => {
  const s = createEmptySprite(32, 32);
  let sp = s;
  sp.palette = pal;
  // Body (long smooth elliptical)
  sp = drawRect(sp, 4, 11, 22, 6, 1);
  sp = drawRect(sp, 3, 12, 24, 4, 1);
  sp = drawRect(sp, 5, 10, 18, 8, 1);
  sp = drawRect(sp, 6, 9, 14, 10, 1);
  // Dither body for scale texture
  sp = drawDitherRect(sp, 6, 11, 18, 6, 1, 3, 4);
  sp = drawDitherRect(sp, 6, 12, 17, 4, 1, 8, 3);
  // Mouth
  sp = drawPixel(sp, 2, 13, 4);
  // Eye (large, expressive)
  sp = drawRect(sp, 5, 11, 2, 2, 5);
  sp = drawPixel(sp, 5, 11, 4); // pupil
  sp = drawPixel(sp, 6, 11, 5); // shine
  // Dorsal fin (top) with ray detail
  sp = drawRect(sp, 12, 7, 4, 2, 2);
  sp = drawPixel(sp, 13, 6, 2);
  sp = drawPixel(sp, 14, 5, 2);
  sp = drawPixel(sp, 13, 7, 3); // fin highlight
  // Ventral fin (bottom)
  sp = drawRect(sp, 14, 18, 3, 2, 2);
  sp = drawPixel(sp, 15, 19, 2);
  sp = drawPixel(sp, 14, 19, 3);
  // Pectoral fin (side)
  sp = drawPixel(sp, 9, 16, 3);
  sp = drawPixel(sp, 10, 17, 3);
  // Tail fan with ray pattern
  sp = drawRect(sp, 26, 10, 4, 8, 1);
  sp = drawDitherRect(sp, 26, 11, 3, 6, 1, 3, 4);
  sp = drawPixel(sp, 28, 9, 3);
  sp = drawPixel(sp, 28, 17, 3);
  sp = drawPixel(sp, 29, 8, 3);
  sp = drawPixel(sp, 29, 18, 3);
  sp = drawPixel(sp, 27, 11, 3);
  sp = drawPixel(sp, 27, 16, 3);
  // Scale dots (decorative)
  for (let y = 11; y <= 16; y += 2) {
    for (let x = 8; x <= 22; x += 3) {
      sp = drawPixel(sp, x, y, 3);
    }
  }
  // Lateral line
  sp = drawLine(sp, 6, 14, 24, 14, 2);
  sp = drawPixel(sp, 7, 14, 3); // line highlight
  // Belly shine
  sp = drawPixel(sp, 12, 17, 8);
  sp = drawPixel(sp, 14, 17, 8);
  return sp;
};

// ═══════════════════════════════════════════════════════════════
// Enhanced 48×48 species generators (Phase C)
// Uses Floyd dithering, organic texture, depth shading, edge highlight
// ═══════════════════════════════════════════════════════════════

const generateDog48 = (pal: string[]): PixelSprite => {
  const s = createEmptySprite(48, 48);
  let sp = s;
  sp.palette = pal;
  // Body (expanded oval with fur dithering)
  sp = drawRect(sp, 13, 20, 22, 13, 1);
  sp = drawRect(sp, 15, 19, 18, 15, 1);
  sp = drawRect(sp, 16, 18, 16, 1, 1);
  sp = drawRect(sp, 17, 17, 14, 1, 1);
  // Floyd dither body for natural fur texture
  sp = drawFloydDither(sp, 15, 20, 18, 12, 1, 3, 0.3);
  // Belly with gradient
  sp = drawRect(sp, 17, 23, 14, 8, 8);
  sp = drawFloydDither(sp, 17, 24, 14, 6, 8, 3, 0.35);
  // Chest
  sp = drawRect(sp, 16, 19, 7, 6, 8);
  sp = drawFloydDither(sp, 17, 20, 5, 4, 8, 3, 0.3);
  // Head (larger circle, more detail)
  sp = drawCircle(sp, 21, 14, 10, 1, true);
  sp = drawRect(sp, 12, 9, 18, 12, 1);
  sp = drawFloydDither(sp, 14, 9, 14, 6, 1, 3, 0.3);
  // Snout (longer, more defined)
  sp = drawRect(sp, 15, 16, 9, 5, 2);
  sp = drawRect(sp, 16, 15, 7, 1, 2);
  sp = drawRect(sp, 17, 14, 5, 1, 2);
  sp = drawPixel(sp, 19, 14, 6); // nose
  sp = drawPixel(sp, 18, 15, 3); // snout highlight
  sp = drawFloydDither(sp, 17, 16, 5, 3, 2, 3, 0.3);
  // Eyes (3×3 with pupil and double shine)
  sp = drawRect(sp, 13, 10, 3, 3, 5);
  sp = drawRect(sp, 21, 10, 3, 3, 5);
  sp = drawRect(sp, 13, 10, 2, 2, 4);
  sp = drawRect(sp, 21, 10, 2, 2, 4);
  sp = drawPixel(sp, 13, 10, 5);
  sp = drawPixel(sp, 21, 10, 5);
  sp = drawPixel(sp, 15, 9, 13); // specular highlight
  sp = drawPixel(sp, 23, 9, 13);
  // Eyebrows
  sp = drawPixel(sp, 12, 9, 2);
  sp = drawPixel(sp, 20, 9, 2);
  sp = drawPixel(sp, 24, 9, 2);
  // Mouth line
  sp = drawLine(sp, 17, 18, 21, 18, 4);
  // Ears (longer, floppy with inner detail)
  sp = drawRect(sp, 6, 4, 8, 14, 1);
  sp = drawRect(sp, 8, 3, 5, 13, 1);
  sp = drawRect(sp, 9, 4, 3, 9, 7);
  sp = drawPixel(sp, 10, 6, 6); // inner ear vein
  sp = drawDitherRect(sp, 9, 5, 3, 7, 7, 3, 3);
  sp = drawRect(sp, 28, 4, 8, 14, 1);
  sp = drawRect(sp, 31, 3, 5, 13, 1);
  sp = drawRect(sp, 33, 4, 3, 9, 7);
  sp = drawPixel(sp, 34, 6, 6);
  sp = drawDitherRect(sp, 33, 5, 3, 7, 7, 3, 3);
  // Front legs with joint detail
  sp = drawRect(sp, 15, 32, 5, 13, 1);
  sp = drawRect(sp, 16, 33, 4, 12, 2);
  sp = drawRect(sp, 22, 32, 5, 13, 1);
  sp = drawRect(sp, 23, 33, 4, 12, 2);
  // Knee joints
  sp = drawPixel(sp, 16, 32, 3);
  sp = drawPixel(sp, 23, 32, 3);
  // Back legs (darker for depth)
  sp = drawRect(sp, 11, 32, 4, 11, 2);
  sp = drawRect(sp, 27, 32, 4, 11, 2);
  sp = drawDitherRect(sp, 11, 33, 4, 9, 2, 3, 4);
  sp = drawDitherRect(sp, 27, 33, 4, 9, 2, 3, 4);
  // Paws with toe detail
  sp = drawRect(sp, 13, 43, 7, 3, 3);
  sp = drawRect(sp, 21, 43, 7, 3, 3);
  sp = drawRect(sp, 10, 42, 5, 3, 3);
  sp = drawRect(sp, 28, 42, 5, 3, 3);
  sp = drawPixel(sp, 14, 44, 1); sp = drawPixel(sp, 16, 44, 1);
  sp = drawPixel(sp, 22, 44, 1); sp = drawPixel(sp, 24, 44, 1);
  // Tail (curled with highlight and fur detail)
  sp = drawRect(sp, 35, 19, 3, 2, 1);
  sp = drawRect(sp, 36, 18, 2, 1, 1);
  sp = drawPixel(sp, 37, 17, 1);
  sp = drawPixel(sp, 38, 17, 1);
  sp = drawPixel(sp, 38, 18, 1);
  sp = drawPixel(sp, 37, 20, 3);
  sp = drawPixel(sp, 36, 21, 3);
  // Rim light
  sp = drawPixel(sp, 14, 18, 3);
  sp = drawPixel(sp, 31, 21, 3);
  sp = drawPixel(sp, 13, 20, 3);
  sp = drawPixel(sp, 32, 22, 3);
  // Nose detail
  sp = drawPixel(sp, 19, 13, 6);
  // Organic fur texture
  sp = drawOrganicTexture(sp, 14, 21, 18, 10, 1, 3, 0.12, 13);
  // Depth shading for volume
  sp = applyDepthShading(sp, 11, 30, 24, 14, 11, 1.2);
  // Edge highlight for light catch
  sp = applyEdgeHighlight(sp, 6, 2, 34, 44, 10, 'top-left', 0.2);
  return sp;
};

const generateCat48 = (pal: string[]): PixelSprite => {
  const s = createEmptySprite(48, 48);
  let sp = s;
  sp.palette = pal;
  // Body (slender elegant oval)
  sp = drawRect(sp, 14, 22, 16, 11, 1);
  sp = drawRect(sp, 16, 20, 13, 14, 1);
  sp = drawRect(sp, 17, 19, 11, 1, 1);
  sp = drawRect(sp, 18, 18, 9, 1, 1);
  sp = drawFloydDither(sp, 16, 22, 13, 11, 1, 3, 0.28);
  // Belly
  sp = drawRect(sp, 18, 24, 10, 7, 8);
  sp = drawFloydDither(sp, 18, 25, 10, 5, 8, 3, 0.3);
  // Head (round elegant)
  sp = drawCircle(sp, 21, 12, 9, 1, true);
  sp = drawRect(sp, 13, 7, 16, 10, 1);
  sp = drawFloydDither(sp, 15, 7, 12, 5, 1, 3, 0.28);
  // Pointed ears with inner ear detail
  sp = drawRect(sp, 11, 3, 5, 8, 1);
  sp = drawPixel(sp, 10, 4, 1);
  sp = drawPixel(sp, 9, 5, 1);
  sp = drawPixel(sp, 10, 5, 1);
  sp = drawRect(sp, 12, 4, 2, 5, 7);
  sp = drawPixel(sp, 12, 6, 6);
  sp = drawRect(sp, 27, 3, 5, 8, 1);
  sp = drawPixel(sp, 33, 4, 1);
  sp = drawPixel(sp, 34, 5, 1);
  sp = drawPixel(sp, 33, 5, 1);
  sp = drawRect(sp, 30, 4, 2, 5, 7);
  sp = drawPixel(sp, 30, 6, 6);
  // Eyes (almond 4×3 with pupil slit)
  sp = drawRect(sp, 13, 10, 4, 3, 5);
  sp = drawRect(sp, 23, 10, 4, 3, 5);
  sp = drawRect(sp, 14, 10, 2, 2, 4);
  sp = drawRect(sp, 24, 10, 2, 2, 4);
  sp = drawPixel(sp, 14, 11, 4); // vertical pupil slit
  sp = drawPixel(sp, 24, 11, 4);
  sp = drawPixel(sp, 13, 10, 5);
  sp = drawPixel(sp, 23, 10, 5);
  sp = drawPixel(sp, 16, 9, 13);
  sp = drawPixel(sp, 26, 9, 13);
  // Nose
  sp = drawRect(sp, 19, 15, 3, 2, 6);
  sp = drawPixel(sp, 20, 16, 6);
  // Mouth
  sp = drawPixel(sp, 18, 17, 4);
  sp = drawPixel(sp, 22, 17, 4);
  sp = drawLine(sp, 19, 17, 21, 17, 4);
  // Whiskers (8 lines, longer)
  const whiskerPoints = [[7,12],[7,13],[7,14],[7,15],[33,12],[33,13],[33,14],[33,15]];
  for (const [wx, wy] of whiskerPoints) {
    sp = drawPixel(sp, wx, wy, 2);
  }
  // Front legs (slender with gradient)
  sp = drawRect(sp, 18, 33, 3, 11, 1);
  sp = drawRect(sp, 24, 33, 3, 11, 1);
  sp = drawFloydDither(sp, 18, 34, 3, 9, 1, 2, 0.35);
  sp = drawFloydDither(sp, 24, 34, 3, 9, 1, 2, 0.35);
  // Paws (elegant)
  sp = drawRect(sp, 17, 43, 5, 3, 3);
  sp = drawRect(sp, 23, 43, 5, 3, 3);
  sp = drawPixel(sp, 18, 44, 1); sp = drawPixel(sp, 20, 44, 1);
  sp = drawPixel(sp, 24, 44, 1); sp = drawPixel(sp, 26, 44, 1);
  // Long elegant tail with swoop
  sp = drawRect(sp, 32, 24, 2, 14, 2);
  sp = drawPixel(sp, 33, 23, 2);
  sp = drawPixel(sp, 34, 22, 1);
  sp = drawPixel(sp, 35, 21, 1);
  sp = drawPixel(sp, 36, 22, 1);
  sp = drawPixel(sp, 37, 23, 1);
  sp = drawPixel(sp, 36, 24, 3);
  sp = drawPixel(sp, 35, 25, 3);
  sp = drawPixel(sp, 34, 26, 3);
  // Rim light on edges
  sp = drawPixel(sp, 15, 19, 3);
  sp = drawPixel(sp, 28, 21, 3);
  sp = drawPixel(sp, 14, 22, 3);
  sp = drawPixel(sp, 29, 23, 3);
  // Organic fur texture
  sp = drawOrganicTexture(sp, 15, 22, 14, 10, 1, 3, 0.1, 37);
  // Depth shading
  sp = applyDepthShading(sp, 12, 29, 22, 16, 11, 1.3);
  sp = applyEdgeHighlight(sp, 9, 2, 32, 44, 10, 'top-left', 0.22);
  return sp;
};

const generateRabbit48 = (pal: string[]): PixelSprite => {
  const s = createEmptySprite(48, 48);
  let sp = s;
  sp.palette = pal;
  // Body (pear-shaped, wider at bottom)
  sp = drawRect(sp, 12, 20, 20, 11, 1);
  sp = drawRect(sp, 14, 18, 16, 14, 1);
  sp = drawRect(sp, 11, 24, 22, 8, 1);
  sp = drawFloydDither(sp, 14, 20, 16, 10, 1, 3, 0.3);
  // Belly
  sp = drawRect(sp, 16, 24, 14, 8, 8);
  sp = drawFloydDither(sp, 16, 25, 14, 6, 8, 3, 0.3);
  // Head
  sp = drawCircle(sp, 21, 13, 8, 1, true);
  sp = drawRect(sp, 14, 10, 14, 8, 1);
  sp = drawFloydDither(sp, 16, 10, 10, 5, 1, 3, 0.28);
  // Extra-long ears (signature feature)
  sp = drawRect(sp, 12, 0, 5, 17, 1);
  sp = drawRect(sp, 14, 1, 3, 15, 1);
  sp = drawRect(sp, 15, 2, 2, 13, 7);
  sp = drawPixel(sp, 15, 4, 6); // ear vein 1
  sp = drawPixel(sp, 15, 8, 6); // ear vein 2
  sp = drawPixel(sp, 15, 12, 6); // ear vein 3
  sp = drawRect(sp, 27, 0, 5, 17, 1);
  sp = drawRect(sp, 29, 1, 3, 15, 1);
  sp = drawRect(sp, 30, 2, 2, 13, 7);
  sp = drawPixel(sp, 30, 4, 6);
  sp = drawPixel(sp, 30, 8, 6);
  sp = drawPixel(sp, 30, 12, 6);
  // Eyes (large expressive 3×3)
  sp = drawRect(sp, 16, 12, 3, 3, 5);
  sp = drawRect(sp, 24, 12, 3, 3, 5);
  sp = drawRect(sp, 16, 12, 2, 2, 4);
  sp = drawRect(sp, 24, 12, 2, 2, 4);
  sp = drawPixel(sp, 16, 11, 13);
  sp = drawPixel(sp, 24, 11, 13);
  // Nose
  sp = drawRect(sp, 20, 16, 3, 2, 6);
  // Cheeks (fluffy)
  sp = drawPixel(sp, 14, 15, 3); sp = drawPixel(sp, 13, 16, 3);
  sp = drawPixel(sp, 28, 15, 3); sp = drawPixel(sp, 29, 16, 3);
  // Mouth
  sp = drawPixel(sp, 20, 18, 4); sp = drawPixel(sp, 23, 18, 4);
  // Strong hind legs with muscle definition
  sp = drawRect(sp, 9, 28, 7, 12, 1);
  sp = drawRect(sp, 28, 28, 7, 12, 1);
  sp = drawFloydDither(sp, 9, 29, 7, 10, 1, 2, 0.35);
  sp = drawFloydDither(sp, 28, 29, 7, 10, 1, 2, 0.35);
  // Thigh muscle bulge
  sp = drawRect(sp, 10, 29, 5, 4, 2);
  sp = drawRect(sp, 29, 29, 5, 4, 2);
  sp = drawPixel(sp, 11, 30, 3); sp = drawPixel(sp, 30, 30, 3);
  // Feet (long)
  sp = drawRect(sp, 7, 40, 8, 4, 2);
  sp = drawRect(sp, 29, 40, 8, 4, 2);
  sp = drawRect(sp, 7, 43, 8, 3, 3);
  sp = drawRect(sp, 29, 43, 8, 3, 3);
  sp = drawPixel(sp, 8, 41, 3); sp = drawPixel(sp, 30, 41, 3);
  // Small front paws
  sp = drawRect(sp, 17, 33, 3, 5, 1);
  sp = drawRect(sp, 25, 33, 3, 5, 1);
  sp = drawPixel(sp, 18, 34, 3); sp = drawPixel(sp, 26, 34, 3);
  // Fluffy round tail (pompom)
  sp = drawCircle(sp, 34, 28, 5, 3, true);
  sp = drawCircle(sp, 34, 28, 3, 8, true);
  sp = drawPixel(sp, 34, 26, 13);
  // Whiskers
  sp = drawPixel(sp, 11, 15, 2); sp = drawPixel(sp, 31, 15, 2);
  sp = drawPixel(sp, 10, 16, 2); sp = drawPixel(sp, 32, 16, 2);
  // Organic fur texture
  sp = drawOrganicTexture(sp, 13, 21, 20, 12, 1, 3, 0.1, 53);
  // Depth shading
  sp = applyDepthShading(sp, 8, 26, 30, 20, 11, 1.1);
  sp = applyEdgeHighlight(sp, 12, 1, 26, 44, 10, 'top-left', 0.2);
  return sp;
};

const generateHamster48 = (pal: string[]): PixelSprite => {
  const s = createEmptySprite(48, 48);
  let sp = s;
  sp.palette = pal;
  // Large round body
  sp = drawCircle(sp, 22, 21, 14, 1, true);
  sp = drawRect(sp, 10, 11, 26, 22, 1);
  sp = drawFloydDither(sp, 12, 14, 22, 16, 1, 3, 0.3);
  // Belly (lighter center with dithered edge)
  sp = drawCircle(sp, 22, 23, 8, 8, true);
  sp = drawFloydDither(sp, 16, 20, 14, 9, 8, 3, 0.28);
  // Head area
  sp = drawCircle(sp, 22, 13, 8, 1, true);
  sp = drawFloydDither(sp, 17, 10, 12, 6, 1, 3, 0.25);
  // Small round ears with pink interior
  sp = drawCircle(sp, 15, 8, 5, 1, true);
  sp = drawCircle(sp, 15, 8, 3, 7, true);
  sp = drawPixel(sp, 14, 7, 6);
  sp = drawCircle(sp, 29, 8, 5, 1, true);
  sp = drawCircle(sp, 29, 8, 3, 7, true);
  sp = drawPixel(sp, 28, 7, 6);
  // Beady eyes (3×3 with shine)
  sp = drawRect(sp, 17, 13, 3, 3, 4);
  sp = drawRect(sp, 24, 13, 3, 3, 4);
  sp = drawPixel(sp, 17, 13, 5); sp = drawPixel(sp, 24, 13, 5);
  sp = drawPixel(sp, 19, 12, 13); sp = drawPixel(sp, 26, 12, 13);
  // Nose (tiny pink triangle)
  sp = drawRect(sp, 21, 17, 3, 2, 6);
  sp = drawPixel(sp, 22, 18, 6);
  // Cheek pouches (plump, lighter)
  sp = drawRect(sp, 13, 18, 5, 3, 3);
  sp = drawRect(sp, 27, 18, 5, 3, 3);
  sp = drawRect(sp, 12, 17, 3, 4, 8);
  sp = drawRect(sp, 30, 17, 3, 4, 8);
  sp = drawPixel(sp, 14, 18, 8); sp = drawPixel(sp, 29, 18, 8);
  // Mouth
  sp = drawPixel(sp, 21, 20, 4); sp = drawPixel(sp, 24, 20, 4);
  sp = drawLine(sp, 22, 19, 23, 19, 4);
  // Tiny paws with claws
  sp = drawRect(sp, 13, 34, 5, 4, 1);
  sp = drawRect(sp, 27, 34, 5, 4, 1);
  sp = drawRect(sp, 18, 35, 8, 3, 2);
  sp = drawPixel(sp, 14, 34, 3); sp = drawPixel(sp, 28, 34, 3);
  sp = drawPixel(sp, 12, 37, 4); sp = drawPixel(sp, 31, 37, 4);
  sp = drawPixel(sp, 16, 37, 4); sp = drawPixel(sp, 33, 37, 4);
  // Body roundness highlight
  sp = drawPixel(sp, 11, 16, 3); sp = drawPixel(sp, 34, 17, 3);
  sp = drawPixel(sp, 10, 20, 3); sp = drawPixel(sp, 35, 21, 3);
  // Organic fur texture
  sp = drawOrganicTexture(sp, 11, 15, 24, 18, 1, 3, 0.1, 71);
  // Depth shading
  sp = applyDepthShading(sp, 10, 28, 26, 18, 11, 0.9);
  sp = applyEdgeHighlight(sp, 10, 8, 26, 34, 10, 'top-left', 0.22);
  return sp;
};

const generateBird48 = (pal: string[]): PixelSprite => {
  const s = createEmptySprite(48, 48);
  let sp = s;
  sp.palette = pal;
  // Body (teardrop/teardrop shape)
  sp = drawCircle(sp, 21, 19, 9, 1, true);
  sp = drawRect(sp, 13, 14, 16, 14, 1);
  sp = drawRect(sp, 16, 12, 10, 16, 1);
  sp = drawFloydDither(sp, 14, 14, 14, 10, 1, 3, 0.28);
  // Belly/chest
  sp = drawCircle(sp, 21, 21, 6, 8, true);
  sp = drawFloydDither(sp, 17, 21, 8, 5, 8, 3, 0.25);
  // Head
  sp = drawCircle(sp, 21, 12, 6, 1, true);
  sp = drawPixel(sp, 21, 7, 3);
  sp = drawPixel(sp, 20, 8, 3);
  // Eyes (side-mounted, larger)
  sp = drawRect(sp, 23, 10, 3, 3, 5);
  sp = drawRect(sp, 23, 10, 2, 2, 4);
  sp = drawPixel(sp, 24, 10, 5);
  sp = drawPixel(sp, 25, 9, 13);
  // Beak (pointed, prominent)
  sp = drawRect(sp, 26, 12, 3, 2, 4);
  sp = drawPixel(sp, 28, 12, 4);
  sp = drawPixel(sp, 29, 12, 4);
  sp = drawPixel(sp, 28, 13, 4);
  sp = drawPixel(sp, 27, 14, 4);
  sp = drawPixel(sp, 26, 13, 2); // beak highlight
  // Head crest/plume
  sp = drawPixel(sp, 20, 7, 3); sp = drawPixel(sp, 21, 6, 3);
  sp = drawPixel(sp, 22, 7, 3); sp = drawPixel(sp, 19, 8, 9);
  // Wing (folded with primary/secondary feather layers)
  sp = drawRect(sp, 8, 16, 6, 10, 2);
  sp = drawRect(sp, 9, 15, 4, 12, 2);
  sp = drawRect(sp, 11, 16, 1, 7, 3); // covert feathers
  sp = drawFloydDither(sp, 9, 16, 4, 8, 2, 3, 0.3);
  sp = drawPixel(sp, 10, 21, 3); sp = drawPixel(sp, 11, 19, 3);
  sp = drawPixel(sp, 10, 18, 3); // wing highlights
  // Tail feathers (fan shape with layers)
  sp = drawRect(sp, 2, 21, 8, 1, 2);
  sp = drawRect(sp, 3, 22, 7, 1, 2);
  sp = drawRect(sp, 4, 23, 6, 1, 2);
  sp = drawRect(sp, 1, 19, 4, 1, 2);
  sp = drawRect(sp, 0, 20, 3, 1, 2);
  sp = drawPixel(sp, 0, 18, 2);
  sp = drawPixel(sp, 3, 19, 3); sp = drawPixel(sp, 5, 21, 3);
  sp = drawPixel(sp, 0, 21, 3); // tail highlights
  // Legs (thin, defined with joints)
  sp = drawRect(sp, 16, 32, 2, 8, 6);
  sp = drawRect(sp, 23, 32, 2, 8, 6);
  sp = drawPixel(sp, 16, 33, 4); sp = drawPixel(sp, 23, 33, 4); // knee
  // Feet with 3 toes each
  for (const footX of [14, 22]) {
    sp = drawPixel(sp, footX, 40, 4);
    sp = drawPixel(sp, footX + 1, 40, 4);
    sp = drawPixel(sp, footX + 2, 40, 4);
    sp = drawPixel(sp, footX, 41, 4);
    sp = drawPixel(sp, footX + 4, 41, 4);
  }
  // Organic feather texture
  sp = drawOrganicTexture(sp, 13, 15, 14, 12, 1, 3, 0.08, 89);
  // Depth shading
  sp = applyDepthShading(sp, 2, 26, 38, 16, 11, 1.0);
  sp = applyEdgeHighlight(sp, 1, 5, 32, 38, 10, 'top-left', 0.2);
  return sp;
};

const generateTurtle48 = (pal: string[]): PixelSprite => {
  const s = createEmptySprite(48, 48);
  let sp = s;
  sp.palette = pal;
  // Shell (large dome)
  sp = drawCircle(sp, 22, 19, 12, 1, true);
  sp = drawRect(sp, 11, 12, 22, 14, 1);
  sp = drawFloydDither(sp, 13, 14, 18, 10, 1, 3, 0.28);
  // Shell top ridge
  sp = drawLine(sp, 14, 12, 30, 12, 3);
  sp = drawPixel(sp, 16, 12, 8);
  sp = drawPixel(sp, 22, 12, 8);
  sp = drawPixel(sp, 28, 12, 8);
  // Shell scute pattern (hex grid with highlights)
  sp = drawLine(sp, 17, 12, 17, 25, 2);
  sp = drawLine(sp, 27, 12, 27, 25, 2);
  sp = drawLine(sp, 11, 19, 33, 19, 2);
  sp = drawLine(sp, 12, 16, 32, 16, 2);
  sp = drawLine(sp, 12, 22, 32, 22, 2);
  // Scute intersection highlights
  sp = drawPixel(sp, 17, 16, 3); sp = drawPixel(sp, 27, 16, 3);
  sp = drawPixel(sp, 17, 19, 3); sp = drawPixel(sp, 27, 19, 3);
  sp = drawPixel(sp, 17, 22, 3); sp = drawPixel(sp, 27, 22, 3);
  sp = drawPixel(sp, 22, 16, 3); sp = drawPixel(sp, 22, 19, 3);
  sp = drawPixel(sp, 22, 22, 3);
  // Shell decorative dots
  const hullDots = [[14,15],[30,15],[14,20],[30,20],[14,24],[30,24],[22,14],[22,24]];
  for (const [dx, dy] of hullDots) sp = drawPixel(sp, dx, dy, 9);
  // Shell rim (thick)
  sp = drawRect(sp, 10, 25, 24, 3, 2);
  sp = drawRect(sp, 12, 27, 20, 3, 2);
  sp = drawFloydDither(sp, 11, 25, 22, 3, 2, 3, 0.3);
  sp = drawPixel(sp, 13, 26, 3); sp = drawPixel(sp, 30, 26, 3);
  // Head (protruding with skin texture)
  sp = drawRect(sp, 29, 20, 8, 5, 3);
  sp = drawRect(sp, 31, 19, 6, 1, 3);
  sp = drawRect(sp, 30, 22, 6, 3, 3);
  sp = drawFloydDither(sp, 30, 20, 6, 4, 3, 8, 0.25);
  // Eye with skin fold
  sp = drawRect(sp, 32, 20, 3, 3, 5);
  sp = drawRect(sp, 32, 20, 2, 2, 4);
  sp = drawPixel(sp, 32, 20, 5);
  sp = drawPixel(sp, 34, 19, 13);
  sp = drawPixel(sp, 31, 20, 8); // skin fold above eye
  // Mouth
  sp = drawLine(sp, 35, 23, 36, 23, 4);
  sp = drawPixel(sp, 35, 24, 4);
  // Front legs with scales
  sp = drawRect(sp, 24, 28, 5, 5, 1);
  sp = drawRect(sp, 23, 29, 2, 3, 3);
  sp = drawRect(sp, 27, 30, 1, 2, 3);
  sp = drawPixel(sp, 24, 33, 2); sp = drawPixel(sp, 27, 33, 2); // toes
  sp = drawRect(sp, 7, 28, 5, 5, 1);
  sp = drawRect(sp, 6, 29, 2, 3, 3);
  sp = drawRect(sp, 9, 30, 1, 2, 3);
  sp = drawPixel(sp, 7, 33, 2); sp = drawPixel(sp, 10, 33, 2);
  // Back legs
  sp = drawRect(sp, 16, 30, 5, 3, 1);
  sp = drawRect(sp, 15, 31, 2, 3, 3);
  sp = drawRect(sp, 1, 32, 3, 3, 1);
  sp = drawPixel(sp, 0, 33, 2);
  // Claws on all feet
  for (const cx of [24,27,7,10,16,19,1,3]) {
    sp = drawPixel(sp, cx, 33, 4);
  }
  // Tail stub
  sp = drawRect(sp, 7, 25, 3, 2, 3);
  sp = drawPixel(sp, 8, 25, 1);
  // Shell organic texture
  sp = drawOrganicTexture(sp, 12, 13, 20, 12, 1, 3, 0.06, 47);
  // Skin organic texture
  sp = drawOrganicTexture(sp, 29, 20, 8, 5, 3, 8, 0.08, 59);
  // Depth shading
  sp = applyDepthShading(sp, 1, 24, 38, 22, 11, 1.0);
  sp = applyEdgeHighlight(sp, 10, 12, 24, 18, 10, 'top-left', 0.2);
  return sp;
};

const generateFish48 = (pal: string[]): PixelSprite => {
  const s = createEmptySprite(48, 48);
  let sp = s;
  sp.palette = pal;
  // Body (long smooth elliptical)
  sp = drawRect(sp, 6, 16, 32, 9, 1);
  sp = drawRect(sp, 4, 17, 36, 7, 1);
  sp = drawRect(sp, 7, 15, 28, 12, 1);
  sp = drawRect(sp, 8, 13, 24, 16, 1);
  sp = drawFloydDither(sp, 8, 16, 28, 9, 1, 3, 0.28);
  sp = drawFloydDither(sp, 8, 17, 28, 7, 1, 8, 0.22);
  // Mouth
  sp = drawRect(sp, 2, 19, 4, 2, 4);
  sp = drawPixel(sp, 1, 20, 4);
  sp = drawPixel(sp, 3, 18, 3); // mouth highlight
  // Eye (large with pupil and double shine)
  sp = drawRect(sp, 8, 16, 4, 4, 5);
  sp = drawRect(sp, 9, 17, 2, 2, 4);
  sp = drawPixel(sp, 8, 16, 5);
  sp = drawPixel(sp, 11, 15, 13);
  sp = drawPixel(sp, 9, 16, 13);
  // Gill line
  sp = drawLine(sp, 13, 16, 13, 23, 2);
  sp = drawPixel(sp, 14, 17, 3);
  // Dorsal fin (top) with ray detail
  sp = drawRect(sp, 18, 9, 6, 4, 2);
  sp = drawRect(sp, 19, 10, 4, 3, 2);
  sp = drawPixel(sp, 20, 8, 2);
  sp = drawPixel(sp, 21, 7, 2);
  sp = drawPixel(sp, 19, 11, 3); sp = drawPixel(sp, 22, 9, 3);
  // Fin rays
  for (let fy = 8; fy <= 12; fy++) {
    sp = drawPixel(sp, 20, fy, 3);
    sp = drawPixel(sp, 23, fy, 3);
  }
  // Ventral fin (bottom)
  sp = drawRect(sp, 20, 27, 5, 3, 2);
  sp = drawPixel(sp, 22, 29, 2);
  sp = drawPixel(sp, 21, 28, 3);
  // Pectoral fin (side)
  sp = drawRect(sp, 13, 23, 3, 4, 3);
  sp = drawPixel(sp, 14, 26, 3);
  sp = drawPixel(sp, 13, 23, 8);
  // Tail fin (large fan with ray pattern)
  sp = drawRect(sp, 39, 14, 6, 13, 1);
  sp = drawFloydDither(sp, 39, 15, 5, 11, 1, 3, 0.3);
  sp = drawPixel(sp, 42, 12, 3); sp = drawPixel(sp, 43, 11, 3);
  sp = drawPixel(sp, 44, 13, 3);
  sp = drawPixel(sp, 42, 27, 3); sp = drawPixel(sp, 43, 28, 3);
  sp = drawPixel(sp, 44, 26, 3);
  sp = drawPixel(sp, 42, 13, 3);
  // Tail rays
  for (let ty = 15; ty <= 26; ty += 2) {
    sp = drawLine(sp, 40, ty, 43, ty - 1, 3);
    sp = drawLine(sp, 40, ty + 1, 43, ty + 2, 3);
  }
  // Scale pattern (arc-shaped overlays)
  for (let sy = 16; sy <= 24; sy += 3) {
    for (let sx = 15; sx <= 35; sx += 4) {
      sp = drawPixel(sp, sx, sy, 3);
      sp = drawPixel(sp, sx + 1, sy - 1, 3);
      sp = drawPixel(sp, sx + 2, sy, 3);
    }
  }
  // Lateral line
  sp = drawLine(sp, 8, 20, 37, 20, 2);
  sp = drawPixel(sp, 10, 20, 3); sp = drawPixel(sp, 35, 20, 3);
  // Belly shine
  sp = drawRect(sp, 16, 25, 12, 1, 8);
  sp = drawPixel(sp, 20, 25, 5);
  // Organic scale texture
  sp = drawOrganicTexture(sp, 7, 15, 32, 12, 1, 3, 0.06, 101);
  // Depth shading
  sp = applyDepthShading(sp, 2, 24, 40, 20, 11, 1.0);
  sp = applyEdgeHighlight(sp, 2, 7, 44, 38, 10, 'top-left', 0.2);
  return sp;
};

// ═══════════════════════════════════════════════════════════════
// Species registry → 32×32 generators
// ═══════════════════════════════════════════════════════════════

const SPECIES_SHAPES_32: Record<string, (pal: string[]) => PixelSprite> = {
  dog: generateDog32,
  cat: generateCat32,
  rabbit: generateRabbit32,
  hamster: generateHamster32,
  bird: generateBird32,
  turtle: generateTurtle32,
  fish: generateFish32,
};

// Adapt 48×48 generator to species-specific dimensions
const adaptToSpeciesDim = (sprite: PixelSprite, species: string): PixelSprite => {
  const dim = SPECIES_DIMENSIONS[species];
  if (!dim) return sprite;
  const { width: w, height: h, palette } = sprite;
  const result = createEmptySprite(dim.width, dim.height);
  result.palette = [...palette];
  const ox = Math.floor((w - dim.width) / 2);
  const oy = Math.floor((h - dim.height) / 2);
  for (let y = 0; y < dim.height; y++) {
    for (let x = 0; x < dim.width; x++) {
      const colorIdx = sprite.pixels[y + oy]?.[x + ox];
      if (colorIdx && colorIdx !== 0) {
        result.pixels[y][x] = colorIdx;
      }
    }
  }
  return result;
};

// ═══════════════════════════════════════════════════════════════
// Species-specific showcase generators (uses SPECIES_DIMENSIONS)
// ═══════════════════════════════════════════════════════════════

const generateDogShowcase = (pal: string[]): PixelSprite => {
  const dim = SPECIES_DIMENSIONS.dog;
  const s = createEmptySprite(dim.width, dim.height);
  let sp = s;
  sp.palette = pal;
  const W = dim.width, H = dim.height;
  // Shadow
  sp = drawRect(sp, Math.floor(W*0.2), Math.floor(H*0.9), Math.floor(W*0.6), 3, 11);
  // Back legs (darker, behind)
  sp = drawRect(sp, Math.floor(W*0.2), Math.floor(H*0.65), 4, 9, 2);
  sp = drawRect(sp, Math.floor(W*0.6), Math.floor(H*0.65), 4, 9, 2);
  // Tail (behind body)
  sp = drawRect(sp, Math.floor(W*0.02), Math.floor(H*0.4), 6, 3, 2);
  sp = drawPixel(sp, Math.floor(W*0.0), Math.floor(H*0.38), 2);
  // Body
  sp = drawRect(sp, Math.floor(W*0.18), Math.floor(H*0.35), Math.floor(W*0.64), Math.floor(H*0.38), 1);
  sp = drawRect(sp, Math.floor(W*0.15), Math.floor(H*0.38), Math.floor(W*0.7), Math.floor(H*0.32), 1);
  // Belly
  sp = drawRect(sp, Math.floor(W*0.28), Math.floor(H*0.52), Math.floor(W*0.44), Math.floor(H*0.18), 8);
  sp = drawFloydDither(sp, Math.floor(W*0.28), Math.floor(H*0.48), Math.floor(W*0.44), Math.floor(H*0.22), 8, 1, 0.45);
  // Front legs
  sp = drawRect(sp, Math.floor(W*0.28), Math.floor(H*0.68), 4, 10, 1);
  sp = drawRect(sp, Math.floor(W*0.58), Math.floor(H*0.68), 4, 10, 1);
  // Paws
  sp = drawRect(sp, Math.floor(W*0.24), Math.floor(H*0.88), 6, 2, 3);
  sp = drawRect(sp, Math.floor(W*0.54), Math.floor(H*0.88), 6, 2, 3);
  // Head
  sp = drawRect(sp, Math.floor(W*0.25), Math.floor(H*0.05), Math.floor(W*0.5), Math.floor(H*0.32), 1);
  sp = drawRect(sp, Math.floor(W*0.22), Math.floor(H*0.1), Math.floor(W*0.56), Math.floor(H*0.25), 1);
  sp = drawRect(sp, Math.floor(W*0.28), Math.floor(H*0.08), Math.floor(W*0.44), Math.floor(H*0.28), 3);
  // Snout (forward)
  sp = drawRect(sp, Math.floor(W*0.45), Math.floor(H*0.25), Math.floor(W*0.32), Math.floor(H*0.15), 2);
  sp = drawRect(sp, Math.floor(W*0.48), Math.floor(H*0.22), Math.floor(W*0.26), Math.floor(H*0.18), 3);
  sp = drawPixel(sp, Math.floor(W*0.72), Math.floor(H*0.28), 6);
  // Eyes
  sp = drawRect(sp, Math.floor(W*0.28), Math.floor(H*0.14), 3, 3, 5);
  sp = drawRect(sp, Math.floor(W*0.48), Math.floor(H*0.14), 3, 3, 5);
  sp = drawPixel(sp, Math.floor(W*0.28), Math.floor(H*0.13), 4);
  sp = drawPixel(sp, Math.floor(W*0.48), Math.floor(H*0.13), 4);
  sp = drawPixel(sp, Math.floor(W*0.27), Math.floor(H*0.14), 5);
  sp = drawPixel(sp, Math.floor(W*0.47), Math.floor(H*0.14), 5);
  // Mouth
  sp = drawPixel(sp, Math.floor(W*0.65), Math.floor(H*0.35), 4);
  sp = drawPixel(sp, Math.floor(W*0.62), Math.floor(H*0.32), 4);
  // Ears (floppy)
  sp = drawRect(sp, Math.floor(W*0.1), Math.floor(H*0.0), 5, 9, 1);
  sp = drawRect(sp, Math.floor(W*0.12), Math.floor(H*0.02), 3, 6, 7);
  sp = drawRect(sp, Math.floor(W*0.6), Math.floor(H*0.0), 5, 9, 1);
  sp = drawRect(sp, Math.floor(W*0.62), Math.floor(H*0.02), 3, 6, 7);
  // Fur texture + depth
  sp = drawOrganicTexture(sp, Math.floor(W*0.2), Math.floor(H*0.35), Math.floor(W*0.6), Math.floor(H*0.35), 1, 3, 0.1, 13);
  sp = applyDepthShading(sp, Math.floor(W*0.1), Math.floor(H*0.6), Math.floor(W*0.8), Math.floor(H*0.5), 11, 1.0);
  sp = applyEdgeHighlight(sp, 0, 0, W, H, 10, 'top-left', 0.2);
  return sp;
};

const generateCatShowcase = (pal: string[]): PixelSprite => {
  const dim = SPECIES_DIMENSIONS.cat;
  const s = createEmptySprite(dim.width, dim.height);
  let sp = s;
  sp.palette = pal;
  const W = dim.width, H = dim.height;
  // Shadow
  sp = drawRect(sp, Math.floor(W*0.2), Math.floor(H*0.88), Math.floor(W*0.6), 2, 11);
  // Back legs
  sp = drawRect(sp, Math.floor(W*0.22), Math.floor(H*0.62), 3, 9, 2);
  sp = drawRect(sp, Math.floor(W*0.62), Math.floor(H*0.62), 3, 9, 2);
  // Tail (long curved)
  sp = drawLine(sp, Math.floor(W*0.85), Math.floor(H*0.5), Math.floor(W*0.95), Math.floor(H*0.35), 2);
  sp = drawLine(sp, Math.floor(W*0.95), Math.floor(H*0.35), Math.floor(W*0.98), Math.floor(H*0.3), 1);
  // Body (slender)
  sp = drawRect(sp, Math.floor(W*0.2), Math.floor(H*0.38), Math.floor(W*0.6), Math.floor(H*0.3), 1);
  sp = drawRect(sp, Math.floor(W*0.22), Math.floor(H*0.35), Math.floor(W*0.56), Math.floor(H*0.33), 1);
  // Belly
  sp = drawRect(sp, Math.floor(W*0.3), Math.floor(H*0.55), Math.floor(W*0.4), Math.floor(H*0.12), 8);
  sp = drawFloydDither(sp, Math.floor(W*0.28), Math.floor(H*0.5), Math.floor(W*0.44), Math.floor(H*0.18), 8, 1, 0.5);
  // Front legs
  sp = drawRect(sp, Math.floor(W*0.32), Math.floor(H*0.67), 3, 9, 1);
  sp = drawRect(sp, Math.floor(W*0.55), Math.floor(H*0.67), 3, 9, 1);
  // Paws
  sp = drawRect(sp, Math.floor(W*0.28), Math.floor(H*0.86), 5, 2, 3);
  sp = drawRect(sp, Math.floor(W*0.52), Math.floor(H*0.86), 5, 2, 3);
  // Head (round)
  sp = drawRect(sp, Math.floor(W*0.25), Math.floor(H*0.04), Math.floor(W*0.5), Math.floor(H*0.3), 1);
  sp = drawRect(sp, Math.floor(W*0.28), Math.floor(H*0.06), Math.floor(W*0.44), Math.floor(H*0.26), 3);
  // Ears (pointed)
  sp = drawRect(sp, Math.floor(W*0.08), Math.floor(H*0.0), 4, 8, 1);
  sp = drawRect(sp, Math.floor(W*0.1), Math.floor(H*0.02), 2, 5, 7);
  sp = drawRect(sp, Math.floor(W*0.68), Math.floor(H*0.0), 4, 8, 1);
  sp = drawRect(sp, Math.floor(W*0.7), Math.floor(H*0.02), 2, 5, 7);
  // Eyes
  sp = drawRect(sp, Math.floor(W*0.28), Math.floor(H*0.14), 3, 3, 5);
  sp = drawRect(sp, Math.floor(W*0.52), Math.floor(H*0.14), 3, 3, 5);
  sp = drawPixel(sp, Math.floor(W*0.28), Math.floor(H*0.13), 4);
  sp = drawPixel(sp, Math.floor(W*0.52), Math.floor(H*0.13), 4);
  sp = drawPixel(sp, Math.floor(W*0.27), Math.floor(H*0.14), 5);
  sp = drawPixel(sp, Math.floor(W*0.51), Math.floor(H*0.14), 5);
  // Nose
  sp = drawPixel(sp, Math.floor(W*0.48), Math.floor(H*0.25), 6);
  sp = drawPixel(sp, Math.floor(W*0.5), Math.floor(H*0.25), 6);
  // Mouth
  sp = drawPixel(sp, Math.floor(W*0.42), Math.floor(H*0.28), 4);
  sp = drawPixel(sp, Math.floor(W*0.54), Math.floor(H*0.28), 4);
  // Whiskers
  for (let w = 0; w < 4; w++) {
    sp = drawLine(sp, Math.floor(W*0.2), Math.floor(H*0.2) + w, Math.floor(W*0.08), Math.floor(H*0.18) + w, 12);
    sp = drawLine(sp, Math.floor(W*0.62), Math.floor(H*0.2) + w, Math.floor(W*0.88), Math.floor(H*0.18) + w, 12);
  }
  // Fur + depth
  sp = drawOrganicTexture(sp, Math.floor(W*0.22), Math.floor(H*0.38), Math.floor(W*0.56), Math.floor(H*0.28), 1, 3, 0.1, 7);
  sp = applyDepthShading(sp, Math.floor(W*0.15), Math.floor(H*0.6), Math.floor(W*0.7), Math.floor(H*0.45), 11, 0.8);
  sp = applyEdgeHighlight(sp, 0, 0, W, H, 10, 'top-left', 0.25);
  return sp;
};

const SPECIES_SHAPES_48: Record<string, (pal: string[]) => PixelSprite> = {
  dog: generateDogShowcase,
  cat: generateCatShowcase,
  rabbit: (pal) => adaptToSpeciesDim(generateRabbit48(pal), 'rabbit'),
  hamster: (pal) => adaptToSpeciesDim(generateHamster48(pal), 'hamster'),
  bird: (pal) => adaptToSpeciesDim(generateBird48(pal), 'bird'),
  turtle: (pal) => adaptToSpeciesDim(generateTurtle48(pal), 'turtle'),
  fish: (pal) => adaptToSpeciesDim(generateFish48(pal), 'fish'),
};

// ═══════════════════════════════════════════════════════════════
// Wall & Floor Tiles (Phase 2 scene elements)
// ═══════════════════════════════════════════════════════════════

export const generateWallTile = (wallpaperId: string): PixelSprite => {
  const sprite = createEmptySprite(16, 16);

  const paletteDefs: Record<string, string[]> = {
    wall_default: ['#FFF8E7', '#F5E6CC', '#F0DDB8', '#E8D5B0', '#FFF2DD'],
    wall_floral: ['#FFF4F4', '#FFE8EC', '#FFD0DA', '#FAC0CC', '#FFDDE4', '#E8C0CC'],
    wall_wood:   ['#D4AA80', '#C8956E', '#BA8562', '#A87850', '#9A6C46', '#B88860'],
    wall_sky:    ['#C8E8F8', '#B8E0F0', '#A0D4E8', '#D8F0FC', '#90C8E0', '#E8F6FC'],
    wall_stripe: ['#F8F4F0', '#F0EAE4', '#E8E0D8', '#ECE6DE', '#DCD4C8'],
  };
  const cols = paletteDefs[wallpaperId] || paletteDefs.wall_default;
  let result = sprite;
  result.palette = ['transparent', ...cols];

  switch (wallpaperId) {
    case 'wall_wood': {
      // Base fill with plank colors alternating every 4 rows
      for (let y = 0; y < 16; y++) {
        const plankIdx = Math.floor(y / 4);
        const base = plankIdx % 2 === 0 ? 1 : 2;
        for (let x = 0; x < 16; x++) {
          result = drawPixel(result, x, y, base);
        }
      }
      // Wood grain: horizontal wavy lines using sinusoidal offset
      for (let y = 0; y < 16; y++) {
        for (let x = 0; x < 16; x++) {
          const grain = Math.sin((x + y * 0.7) * 1.8) * 0.5 + 0.5;
          if (grain > 0.55) result = drawPixel(result, x, y, 3);
          if (grain < 0.25) result = drawPixel(result, x, y, 4);
        }
      }
      // Plank seams
      for (let y = 0; y < 16; y += 4) {
        result = drawLine(result, 0, y, 15, y, 5);
      }
      // Organic variation
      result = drawOrganicTexture(result, 0, 0, 16, 16, 1, 6, 0.12, 42);
      // Depth shading (top slightly lighter)
      result = applyDepthShading(result, 0, 0, 16, 16, 5, 1.5);
      break;
    }
    case 'wall_floral': {
      // Warm pink-cream base
      for (let y = 0; y < 16; y++) {
        for (let x = 0; x < 16; x++) {
          result = drawPixel(result, x, y, (x + y) % 6 === 0 ? 2 : 1);
        }
      }
      // Floyd dither for natural transition
      result = drawFloydDither(result, 0, 0, 16, 16, 1, 2, 0.35);
      // Organic texture for fabric feel
      result = drawOrganicTexture(result, 0, 0, 16, 16, 1, 5, 0.15, 17);
      // Vine/flower pattern at tile center
      result = drawLine(result, 2, 8, 6, 3, 3);
      result = drawLine(result, 10, 8, 14, 3, 3);
      // Small flower blooms
      const bloom = (cx: number, cy: number) => {
        result = drawPixel(result, cx, cy, 4);
        result = drawPixel(result, cx - 1, cy - 1, 3);
        result = drawPixel(result, cx + 1, cy - 1, 3);
        result = drawPixel(result, cx - 1, cy + 1, 3);
        result = drawPixel(result, cx + 1, cy + 1, 3);
      };
      bloom(6, 3);
      bloom(14, 3);
      // Subtle leaf accents
      result = drawPixel(result, 4, 7, 6);
      result = drawPixel(result, 12, 7, 6);
      result = drawPixel(result, 8, 10, 3);
      // Edge highlight for fabric texture
      result = applyEdgeHighlight(result, 0, 0, 16, 16, 5, 'top-left', 0.2);
      break;
    }
    case 'wall_sky': {
      // Gradient base: top darker, bottom lighter
      for (let y = 0; y < 16; y++) {
        const t = y / 15;
        const ci = t < 0.4 ? 3 : t < 0.7 ? 1 : 2;
        for (let x = 0; x < 16; x++) {
          result = drawPixel(result, x, y, ci);
        }
      }
      // Floyd dither for smooth sky gradient
      result = drawFloydDither(result, 0, 0, 16, 16, 1, 4, 0.5);
      result = drawFloydDither(result, 8, 0, 8, 8, 2, 5, 0.4);
      // Cloud wisps via organic texture
      result = drawOrganicTexture(result, 0, 2, 16, 6, 1, 6, 0.18, 73);
      result = drawOrganicTexture(result, 4, 8, 10, 5, 2, 6, 0.12, 91);
      break;
    }
    case 'wall_stripe': {
      // Vertical stripes
      for (let y = 0; y < 16; y++) {
        for (let x = 0; x < 16; x++) {
          const stripe = x % 8;
          const ci = stripe < 4 ? 1 : 2;
          result = drawPixel(result, x, y, ci);
        }
      }
      // Floyd dither for natural stripe edge
      result = drawFloydDither(result, 0, 0, 16, 16, 1, 3, 0.4);
      // Paper texture overlay
      result = drawOrganicTexture(result, 0, 0, 16, 16, 2, 5, 0.1, 53);
      result = drawNoiseGrain(result, 0, 0, 16, 16, 4, 0.04, 37);
      // Subtle depth
      result = applyDepthShading(result, 0, 0, 16, 16, 5, 1.2);
      break;
    }
    default: { // wall_default
      // Warm cream base with subtle variation
      for (let y = 0; y < 16; y++) {
        for (let x = 0; x < 16; x++) {
          result = drawPixel(result, x, y, (x + y) % 5 === 0 ? 2 : 1);
        }
      }
      // Floyd dither for plaster texture
      result = drawFloydDither(result, 0, 0, 16, 16, 1, 3, 0.3);
      // Organic texture for natural wall surface
      result = drawOrganicTexture(result, 0, 0, 16, 16, 1, 4, 0.08, 11);
      // Subtle noise grain
      result = drawNoiseGrain(result, 0, 0, 16, 16, 5, 0.03, 23);
      // Top-to-bottom gentle shadow
      result = applyDepthShading(result, 0, 0, 16, 16, 4, 0.8);
      break;
    }
  }
  return result;
};

export const generateFloorTile = (floorId: string): PixelSprite => {
  const sprite = createEmptySprite(16, 16);

  const paletteDefs: Record<string, string[]> = {
    floor_default: ['#EAD8B8', '#E0CCAC', '#D8C4A4', '#F0E0C4', '#D0B898', '#C8B088'],
    floor_wood:    ['#D4AA80', '#C8956E', '#BA8562', '#A87850', '#9A6C46', '#B88860', '#C09870'],
    floor_tile:    ['#ECE8E0', '#E4DCD4', '#D8D0C8', '#D0C8BC', '#F0ECE8', '#C8C0B4'],
    floor_grass:   ['#7EC850', '#6DB840', '#5DA838', '#4E9828', '#8FD860', '#8B6A30', '#A8E870'],
  };
  const cols = paletteDefs[floorId] || paletteDefs.floor_default;
  let result = sprite;
  result.palette = ['transparent', ...cols];

  switch (floorId) {
    case 'floor_wood': {
      // Rich wood planks with alternating tones
      for (let y = 0; y < 16; y++) {
        const plankIdx = Math.floor(y / 4);
        const base = [1, 2, 1, 3][plankIdx]; // alternate plank colors
        for (let x = 0; x < 16; x++) {
          result = drawPixel(result, x, y, base);
        }
      }
      // Wood grain lines
      for (let y = 0; y < 16; y++) {
        for (let x = 0; x < 16; x++) {
          const grain = Math.sin((x * 1.3 + y * 0.5) * 2.0) * 0.5 + 0.5;
          if (grain > 0.6) result = drawPixel(result, x, y, 5);
          if (grain < 0.2) result = drawPixel(result, x, y, 4);
        }
      }
      // Plank edges and seams
      for (let y = 0; y < 16; y += 4) {
        result = drawLine(result, 0, y, 15, y, 6);
      }
      for (let x = 0; x < 16; x++) {
        result = drawPixel(result, x, 0, 7);
        result = drawPixel(result, x, 15, 7);
      }
      // Nail holes at plank ends
      for (let py = 4; py < 16; py += 4) {
        result = drawPixel(result, 2, py - 1, 7);
        result = drawPixel(result, 13, py - 1, 7);
      }
      // Organic texture for wood grain detail
      result = drawOrganicTexture(result, 0, 0, 16, 16, 1, 4, 0.1, 77);
      // Depth shading for 3D floor feel
      result = applyDepthShading(result, 0, 0, 16, 16, 4, 1.3);
      result = applyEdgeHighlight(result, 0, 0, 16, 16, 7, 'top-left', 0.15);
      break;
    }
    case 'floor_tile': {
      // Checkerboard tiles with grout
      for (let y = 0; y < 16; y++) {
        for (let x = 0; x < 16; x++) {
          const tx = Math.floor(x / 4);
          const ty = Math.floor(y / 4);
          const ci = (tx + ty) % 2 === 0 ? 1 : 2;
          result = drawPixel(result, x, y, ci);
        }
      }
      // Grout lines between tiles
      for (let y = 0; y < 16; y++) {
        for (let x = 0; x < 16; x++) {
          if (x % 4 === 0 || y % 4 === 0) {
            result = drawPixel(result, x, y, 3);
          }
        }
      }
      // Floyd dither for natural tile variation
      result = drawFloydDither(result, 0, 0, 16, 16, 1, 5, 0.25);
      // Subtle wear/stain marks
      result = drawNoiseGrain(result, 0, 0, 16, 16, 4, 0.06, 13);
      result = drawNoiseGrain(result, 2, 2, 12, 12, 6, 0.03, 29);
      // Organic texture for slight surface irregularity
      result = drawOrganicTexture(result, 0, 0, 16, 16, 2, 5, 0.06, 41);
      break;
    }
    case 'floor_grass': {
      // Rich grass with pseudo-random variation
      for (let y = 0; y < 16; y++) {
        for (let x = 0; x < 16; x++) {
          const r = (x * 7 + y * 13 + (x ^ y)) % 7;
          const ci = r < 2 ? 1 : r < 3 ? 2 : r < 4 ? 4 : r < 5 ? 5 : 3;
          result = drawPixel(result, x, y, ci);
        }
      }
      // Organic texture for grass clumping
      result = drawOrganicTexture(result, 0, 0, 16, 16, 1, 4, 0.25, 19);
      result = drawOrganicTexture(result, 0, 0, 16, 16, 4, 7, 0.15, 83);
      // Soil patches
      for (let y = 0; y < 16; y++) {
        for (let x = 0; x < 16; x++) {
          const soilNoise = Math.sin(x * 3.7 + y * 2.1) * 0.5 + 0.5;
          if (soilNoise > 0.88) result = drawPixel(result, x, y, 5);
        }
      }
      // Floyd dither for natural ground
      result = drawFloydDither(result, 0, 0, 16, 16, 1, 5, 0.3);
      // Depth shading for ground perspective
      result = applyDepthShading(result, 0, 0, 16, 16, 5, 0.7);
      break;
    }
    default: { // floor_default — warm terracotta/clay
      for (let y = 0; y < 16; y++) {
        for (let x = 0; x < 16; x++) {
          result = drawPixel(result, x, y, (x + y) % 5 === 0 ? 2 : 1);
        }
      }
      // Floyd dither for natural clay texture
      result = drawFloydDither(result, 0, 0, 16, 16, 1, 3, 0.35);
      // Organic texture for earthen surface
      result = drawOrganicTexture(result, 0, 0, 16, 16, 1, 5, 0.1, 31);
      // Subtle grit
      result = drawNoiseGrain(result, 0, 0, 16, 16, 4, 0.05, 61);
      result = drawNoiseGrain(result, 0, 0, 16, 16, 6, 0.03, 97);
      // Gentle depth
      result = applyDepthShading(result, 0, 0, 16, 16, 5, 0.6);
      break;
    }
  }
  return result;
};

// ═══════════════════════════════════════════════════════════════
// Sky Tile (for ParkScreen gradient sky)
// ═══════════════════════════════════════════════════════════════

export const generateSkyTile = (): PixelSprite => {
  const sprite = createEmptySprite(24, 8);
  // Deep blue at top → pale cyan at bottom (vertical gradient strip)
  const skyPalette = [
    '#4A90C8', // 1 = deep sky blue (top)
    '#5DA0D4',
    '#78B8E0',
    '#90C8E8',
    '#A8D4F0',
    '#C0E0F4',
    '#D4ECF8',
    '#E8F4FC', // 8 = near-white haze (bottom)
  ];
  let result = sprite;
  result.palette = ['transparent', ...skyPalette];

  // Fill each row with a gradient band, then Floyd-dither between adjacent rows
  for (let y = 0; y < 8; y++) {
    const ci = y + 1; // palette index matches row for simple gradient
    for (let x = 0; x < 24; x++) {
      result = drawPixel(result, x, y, ci);
    }
  }
  // Floyd dither between adjacent gradient bands for smooth transitions
  for (let y = 0; y < 7; y++) {
    result = drawFloydDither(result, 0, y * 1, 24, 2, y + 1, y + 2, 0.45);
  }
  // Add cloud wisp texture in the upper-middle rows
  result = drawOrganicTexture(result, 2, 1, 20, 3, 5, 8, 0.1, 37);
  result = drawOrganicTexture(result, 6, 3, 16, 3, 6, 8, 0.08, 91);
  // Subtle horizontal atmospheric haze
  for (let y = 4; y < 8; y++) {
    for (let x = 0; x < 24; x++) {
      const haze = (Math.sin(x * 1.7 + y * 3.1) * 0.5 + 0.5);
      if (haze > 0.75) result = drawPixel(result, x, y, 8);
    }
  }
  return result;
};

// ═══════════════════════════════════════════════════════════════
// Atmospheric Lighting Sprites (Phase D)
// ═══════════════════════════════════════════════════════════════

/** Radial light glow — warm circular gradient from center outward */
export const generateLightGlow = (radius: number, intensity: number): PixelSprite => {
  const size = radius * 2 + 2;
  const sprite = createEmptySprite(size, size);
  let result = sprite;
  result.palette = ['transparent', '#FFF8E0', '#FFF0C0', '#FFE8A0', '#FFF4D0'];

  const cx = radius + 1;
  const cy = radius + 1;
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const dist = Math.sqrt((x - cx) ** 2 + (y - cy) ** 2);
      const t = dist / radius;
      if (t >= 1) continue;
      const ci = t < 0.3 * intensity ? 1 : t < 0.6 * intensity ? 2 : t < 0.85 * intensity ? 3 : 4;
      result = drawPixel(result, x, y, ci);
    }
  }
  // Floyd dither outer edge for natural falloff
  result = drawFloydDither(result, 0, 0, size, size, 4, 0, 0.3 * intensity);
  result = drawFloydDither(result, cx - radius + 2, cy - radius + 2, (radius - 2) * 2, (radius - 2) * 2, 1, 2, 0.5 * intensity);
  return result;
};

/** Window light beam — trapezoidal shaft of light with dithering */
export const generateWindowBeam = (width: number, height: number): PixelSprite => {
  const sprite = createEmptySprite(width, height);
  let result = sprite;
  result.palette = ['transparent', '#FFFEF9', '#FFF8E0', '#FFF2CC', '#FFEAB8'];

  const midX = width / 2;
  for (let y = 0; y < height; y++) {
    const progress = y / height;
    // Beam narrows toward bottom
    const spread = (progress * 0.7 + 0.3) * width / 2;
    const left = Math.max(0, Math.floor(midX - spread));
    const right = Math.min(width - 1, Math.ceil(midX + spread));
    for (let x = left; x <= right; x++) {
      const distFromCenter = Math.abs(x - midX) / spread;
      const ci = distFromCenter < 0.3 ? 1 : distFromCenter < 0.6 ? 2 : distFromCenter < 0.8 ? 3 : 4;
      result = drawPixel(result, x, y, ci);
    }
  }
  // Floyd dither for soft light edge
  result = drawFloydDither(result, 0, 0, width, height, 1, 0, 0.6);
  result = drawFloydDither(result, 0, height / 2, width, height / 2, 2, 4, 0.4);
  // Bright core highlight
  for (let y = 0; y < height * 0.3; y++) {
    result = drawPixel(result, Math.floor(midX), y, 1);
    result = drawPixel(result, Math.floor(midX) - 1, y, 1);
  }
  return result;
};

/** Dappled light — scattered circular light spots with organic variation */
export const generateDappledLight = (clusterSize: number): PixelSprite => {
  const size = clusterSize * 4;
  const sprite = createEmptySprite(size, size);
  let result = sprite;
  result.palette = ['transparent', '#FFFEF9', '#FFF8E0', '#FFEAB8'];

  // Generate light dapples using pseudo-random positions
  for (let i = 0; i < clusterSize; i++) {
    const cx = 2 + ((i * 137 + 53) % (size - 4));
    const cy = 2 + ((i * 251 + 97) % (size - 4));
    const r = 2 + (i % 3);
    for (let y = -r; y <= r; y++) {
      for (let x = -r; x <= r; x++) {
        const dist = Math.sqrt(x * x + y * y);
        if (dist <= r) {
          const ci = dist < r * 0.4 ? 1 : dist < r * 0.7 ? 2 : 3;
          result = drawPixel(result, cx + x, cy + y, ci);
        }
      }
    }
    // Floyd dither edges
    result = drawFloydDither(result, cx - r, cy - r, r * 2 + 1, r * 2 + 1, 2, 0, 0.4);
  }
  return result;
};

/** Atmosphere overlay — Floyd-dithered color-to-transparent tile for day/night */
export const generateAtmosphereOverlay = (tintHex: string, alpha: number): PixelSprite => {
  const sprite = createEmptySprite(16, 16);
  let result = sprite;
  result.palette = ['transparent', tintHex];
  // Floyd dither: color 1 (tint) dithered against color 0 (transparent)
  result = drawFloydDither(result, 0, 0, 16, 16, 1, 0, alpha);
  // Add slight organic variation
  result = drawOrganicTexture(result, 0, 0, 16, 16, 1, 0, alpha * 0.3, 7);
  return result;
};

// ═══════════════════════════════════════════════════════════════
// Grass Texture & Light Spots (Phase 3 park environment)
// ═══════════════════════════════════════════════════════════════

/** Procedural grass grain texture — 4 spec greens with sinusoidal distribution */
export const generateGrassTexture = (width: number, height: number): PixelSprite => {
  const greens = [BASE_PALETTE_16[0], BASE_PALETTE_16[1], BASE_PALETTE_16[2], BASE_PALETTE_16[3]];
  const s = createEmptySprite(width, height);
  s.palette = ['transparent', ...greens];
  let sp = s;
  for (let y = 0; y < height; y += 3) {
    for (let x = 0; x < width; x += 3) {
      const sway = Math.sin(x * 0.35 + y * 0.22) * 0.18;
      const shade = 0.5 + sway;
      const ci = shade < 0.35 ? 4 : shade < 0.55 ? 3 : shade < 0.78 ? 2 : 1;
      sp = drawRect(sp, x, y, 3, 3, ci);
      if ((x + y) % 6 === 0) {
        sp = drawPixel(sp, x + 1, y + 1, ci === 4 ? 3 : ci + 1);
      }
    }
  }
  // Organic texture overlay for depth
  sp = drawOrganicTexture(sp, 0, 0, width, height, 2, 4, 0.08, 42);
  return sp;
};

/** Small light dapple spot — semi-transparent yellow oval */
export const generateLightSpot = (): PixelSprite => {
  const s = createEmptySprite(12, 6);
  s.palette = ['transparent', '#FFFACD'];
  let sp = s;
  sp = drawRect(sp, 1, 0, 10, 6, 1);
  sp = drawDitherRect(sp, 1, 0, 10, 6, 1, 0, 5);
  return sp;
};

// ═══════════════════════════════════════════════════════════════
// Furniture Sprites (existing 16×16, kept for compatibility)
// ═══════════════════════════════════════════════════════════════

export const generateFurnitureSprite = (itemId: string): PixelSprite | null => {
  const size = 16;
  const sprite = createEmptySprite(size, size);

  switch (itemId) {
    case 'sofa': {
      let s = sprite;
      s.palette = ['transparent', '#D4886A', '#C07058', '#A05840', '#E8C8B0', '#E8B898'];
      s = drawRect(s, 1, 8, 14, 4, 1);
      s = drawDitherRect(s, 2, 9, 12, 3, 1, 4, 4);
      s = drawRect(s, 2, 7, 12, 1, 2);
      s = drawRect(s, 0, 4, 2, 4, 3);
      s = drawRect(s, 14, 4, 2, 4, 3);
      s = drawDitherRect(s, 0, 5, 2, 3, 3, 5, 3);
      s = drawDitherRect(s, 14, 5, 2, 3, 3, 5, 3);
      s = drawRect(s, 3, 10, 2, 3, 4);
      s = drawRect(s, 7, 10, 2, 3, 4);
      s = drawRect(s, 11, 10, 2, 3, 4);
      return s;
    }
    case 'bed': {
      let s = sprite;
      s.palette = ['transparent', '#D4B896', '#C4A886', '#B49876', '#FFF0E0', '#FFE8D4'];
      s = drawRect(s, 2, 7, 12, 5, 1);
      s = drawDitherRect(s, 3, 8, 10, 4, 1, 2, 4);
      s = drawRect(s, 3, 5, 10, 2, 4);
      s = drawDitherRect(s, 4, 5, 8, 1, 4, 5, 3);
      s = drawRect(s, 3, 7, 10, 3, 5);
      s = drawRect(s, 0, 8, 2, 3, 2);
      s = drawRect(s, 14, 8, 2, 3, 2);
      s = drawDitherRect(s, 0, 9, 2, 2, 2, 3, 3);
      s = drawDitherRect(s, 14, 9, 2, 2, 2, 3, 3);
      return s;
    }
    case 'table': {
      let s = sprite;
      s.palette = ['transparent', '#C8956E', '#B08058', '#A07048', '#8B5E3C', '#D4AA80'];
      s = drawRect(s, 1, 2, 14, 2, 1);
      s = drawDitherRect(s, 2, 2, 12, 1, 1, 5, 3);
      s = drawRect(s, 2, 4, 1, 8, 2);
      s = drawRect(s, 13, 4, 1, 8, 2);
      s = drawRect(s, 7, 4, 1, 8, 2);
      s = drawDitherRect(s, 2, 5, 1, 6, 2, 3, 4);
      s = drawDitherRect(s, 13, 5, 1, 6, 2, 3, 4);
      return s;
    }
    case 'plant': {
      let s = sprite;
      s.palette = ['transparent', '#7EC850', '#5DA838', '#8B6914', '#4E9020'];
      s = drawRect(s, 7, 10, 2, 5, 3);
      s = drawRect(s, 6, 12, 4, 1, 3);
      s = drawCircle(s, 8, 7, 4, 1, true);
      s = drawCircle(s, 6, 8, 3, 2, true);
      s = drawCircle(s, 10, 8, 3, 4, true);
      s = drawPixel(s, 8, 9, 3);
      s = drawPixel(s, 8, 8, 3);
      return s;
    }
    case 'lamp': {
      let s = sprite;
      s.palette = ['transparent', '#D4AA80', '#C4956A', '#FFF8E0', '#FFF0C0'];
      s = drawRect(s, 7, 1, 2, 3, 1);
      s = drawLine(s, 4, 3, 7, 1, 1);
      s = drawLine(s, 12, 3, 9, 1, 1);
      s = drawRect(s, 4, 3, 8, 4, 4);
      s = drawPixel(s, 8, 7, 2);
      s = drawPixel(s, 8, 8, 2);
      s = drawPixel(s, 8, 9, 2);
      s = drawPixel(s, 8, 10, 2);
      s = drawRect(s, 5, 10, 6, 2, 1);
      return s;
    }
    case 'pet_bowl': {
      let s = sprite;
      s.palette = ['transparent', '#E07050', '#C05840', '#B8956A', '#A08050'];
      s = drawRect(s, 3, 10, 4, 2, 3);
      s = drawRect(s, 9, 10, 4, 2, 3);
      s = drawRect(s, 3, 9, 5, 1, 2);
      s = drawRect(s, 9, 9, 5, 1, 2);
      s = drawPixel(s, 5, 10, 4);
      s = drawPixel(s, 5, 9, 4);
      s = drawPixel(s, 11, 10, 4);
      return s;
    }
    case 'pet_toy': {
      let s = sprite;
      s.palette = ['transparent', '#FF6B8A', '#E05575', '#FFB6C1', '#C04060'];
      s = drawCircle(s, 8, 7, 5, 1, true);
      s = drawCircle(s, 7, 6, 2, 3, true);
      s = drawLine(s, 6, 5, 5, 3, 2);
      s = drawLine(s, 5, 5, 6, 3, 2);
      s = drawLine(s, 10, 5, 9, 3, 2);
      s = drawLine(s, 9, 5, 10, 3, 2);
      return s;
    }
    default:
      return null;
  }
};

// ═══════════════════════════════════════════════════════════════
// Phase 2: Scene Element Generators (15 new)
// ═══════════════════════════════════════════════════════════════

export const generateCloud = (variant: 'small' | 'big' = 'small'): PixelSprite => {
  const w = variant === 'big' ? 24 : 16;
  const h = variant === 'big' ? 12 : 8;
  const s = createEmptySprite(w, h);
  s.palette = ['transparent', '#FFFFFF', '#F4FAFF', '#E8F4FF', '#D8ECFC'];
  let sp = s;
  const cy = Math.floor(h / 2);
  if (variant === 'big') {
    sp = drawCircle(sp, 7, cy, 5, 1, true);
    sp = drawCircle(sp, 13, cy - 1, 4, 1, true);
    sp = drawCircle(sp, 17, cy, 3, 1, true);
    sp = drawRect(sp, 3, cy, 18, 5, 1);
    sp = drawDitherRect(sp, 5, cy - 1, 16, 4, 1, 2, 3);
    // Highlights
    sp = drawPixel(sp, 7, cy - 3, 2);
    sp = drawPixel(sp, 8, cy - 3, 2);
    sp = drawPixel(sp, 14, cy - 2, 2);
  } else {
    sp = drawCircle(sp, 5, cy, 3, 1, true);
    sp = drawCircle(sp, 9, cy - 1, 3, 1, true);
    sp = drawRect(sp, 3, cy, 11, 3, 1);
    sp = drawDitherRect(sp, 4, cy, 9, 2, 1, 2, 3);
    sp = drawPixel(sp, 5, cy - 2, 2);
    sp = drawPixel(sp, 6, cy - 2, 2);
  }
  return sp;
};

export const generateSun = (): PixelSprite => {
  const s = createEmptySprite(16, 16);
  s.palette = ['transparent', '#FFE040', '#FFD020', '#FFC010', '#FFF8A0'];
  let sp = s;
  // Core
  sp = drawCircle(sp, 8, 8, 5, 1, true);
  sp = drawCircle(sp, 8, 7, 3, 4, true); // highlight
  // Rays (8 directions)
  sp = drawRect(sp, 7, 1, 2, 2, 2);   // top
  sp = drawRect(sp, 13, 3, 2, 2, 2);  // top-right
  sp = drawRect(sp, 13, 11, 2, 2, 2); // bottom-right
  sp = drawRect(sp, 7, 13, 2, 2, 2);  // bottom
  sp = drawRect(sp, 1, 11, 2, 2, 2);  // bottom-left
  sp = drawRect(sp, 1, 3, 2, 2, 2);   // top-left
  sp = drawRect(sp, 14, 7, 2, 1, 2);  // right
  sp = drawRect(sp, 0, 7, 2, 1, 2);   // left
  return sp;
};

export const generateTree = (type: 'round' | 'pine' | 'apple' = 'round'): PixelSprite => {
  const w = 24, h = 32;
  const s = createEmptySprite(w, h);
  s.palette = ['transparent', '#5DA838', '#4E9020', '#7EC850', '#8B6914', '#C4956A', '#A0704A'];
  let sp = s;
  // Trunk
  sp = drawRect(sp, 9, 24, 4, 8, 5);
  sp = drawRect(sp, 10, 24, 2, 8, 6);

  if (type === 'pine') {
    // Triangular pine layers
    sp = drawRect(sp, 10, 4, 2, 2, 2);
    sp = drawRect(sp, 8, 6, 6, 3, 1);
    sp = drawRect(sp, 6, 10, 10, 4, 1);
    sp = drawRect(sp, 4, 15, 14, 4, 1);
    sp = drawRect(sp, 2, 20, 18, 5, 1);
    // Highlight edges
    sp = drawPixel(sp, 9, 14, 3);
    sp = drawPixel(sp, 7, 19, 3);
  } else if (type === 'apple') {
    // Round canopy with fruit
    sp = drawCircle(sp, 11, 12, 10, 1, true);
    sp = drawRect(sp, 3, 8, 17, 14, 1);
    sp = drawCircle(sp, 10, 10, 3, 3, true);
    // Apples
    sp.palette.push('#FF6040', '#E05030');
    const apple = sp.palette.length - 2;
    sp = drawPixel(sp, 6, 9, apple);
    sp = drawPixel(sp, 15, 8, apple);
    sp = drawPixel(sp, 10, 18, apple);
    sp = drawPixel(sp, 16, 15, apple);
    sp = drawPixel(sp, 4, 14, apple);
  } else {
    // Round tree
    sp = drawCircle(sp, 11, 12, 10, 1, true);
    sp = drawRect(sp, 3, 8, 17, 10, 1);
    sp = drawCircle(sp, 8, 10, 3, 3, true); // highlight left
    sp = drawCircle(sp, 14, 14, 3, 2, true); // shadow right
  }
  return sp;
};

export const generateFlower = (color: 'red' | 'yellow' | 'white' | 'pink' = 'red'): PixelSprite => {
  const s = createEmptySprite(8, 8);
  const flowerColors: Record<string, string> = {
    red: '#FF5040', yellow: '#FFE040', white: '#FFFFFF', pink: '#FFB6C1',
  };
  s.palette = ['transparent', flowerColors[color], '#FFD020', '#4E9020'];
  let sp = s;
  // Petals (4 around center)
  sp = drawPixel(sp, 3, 2, 1);
  sp = drawPixel(sp, 4, 2, 1);
  sp = drawPixel(sp, 2, 3, 1);
  sp = drawPixel(sp, 5, 3, 1);
  sp = drawPixel(sp, 2, 4, 1);
  sp = drawPixel(sp, 5, 4, 1);
  sp = drawPixel(sp, 3, 5, 1);
  sp = drawPixel(sp, 4, 5, 1);
  // Center
  sp = drawPixel(sp, 3, 3, 2);
  sp = drawPixel(sp, 4, 3, 2);
  sp = drawPixel(sp, 3, 4, 2);
  sp = drawPixel(sp, 4, 4, 2);
  // Stem
  sp = drawPixel(sp, 3, 6, 3);
  sp = drawPixel(sp, 3, 7, 3);
  sp = drawPixel(sp, 4, 7, 3);
  return sp;
};

export const generateFence = (): PixelSprite => {
  const s = createEmptySprite(16, 10);
  s.palette = ['transparent', '#C4956A', '#A0704A', '#8B5E3C', '#D4AA80'];
  let sp = s;
  // Rails
  sp = drawRect(sp, 0, 2, 16, 2, 2);
  sp = drawRect(sp, 0, 6, 16, 2, 2);
  // Posts
  for (let x = 0; x < 16; x += 4) {
    sp = drawRect(sp, x, 0, 2, 10, 1);
    sp = drawRect(sp, x + 1, 1, 1, 9, 4);
    // Post top
    sp = drawPixel(sp, x, 0, 3);
  }
  return sp;
};

export const generatePath = (): PixelSprite => {
  const s = createEmptySprite(8, 8);
  s.palette = ['transparent', '#D4B896', '#C8AC8A', '#DCC8A8'];
  let sp = s;
  for (let y = 0; y < 8; y++) {
    for (let x = 0; x < 8; x++) {
      const r = (x * 11 + y * 7) % 3 + 1;
      sp = drawPixel(sp, x, y, r);
    }
  }
  // Edge stones
  sp = drawPixel(sp, 0, 2, 1);
  sp = drawPixel(sp, 7, 5, 1);
  sp = drawPixel(sp, 3, 0, 1);
  sp = drawPixel(sp, 5, 7, 1);
  return sp;
};

export const generatePond = (): PixelSprite => {
  const w = 32, h = 20;
  const s = createEmptySprite(w, h);
  s.palette = ['transparent', '#5DADE2', '#3D8EC0', '#87CEEB', '#4E9828', '#7EC850', '#FFFFFF'];
  let sp = s;
  // Water body (oval)
  sp = drawCircle(sp, 16, 10, 9, 1, true);
  sp = drawRect(sp, 8, 4, 17, 13, 1);
  // Water highlights
  sp = drawLine(sp, 10, 6, 14, 6, 3);
  sp = drawLine(sp, 9, 8, 12, 8, 3);
  sp = drawPixel(sp, 15, 10, 3);
  // Shore ring
  sp = drawCircle(sp, 16, 10, 10, 4, false);
  sp = drawCircle(sp, 16, 10, 11, 5, false);
  // Lily pad
  sp = drawCircle(sp, 10, 13, 2, 4, true);
  sp = drawPixel(sp, 9, 13, 5);
  // Lily flower
  sp = drawPixel(sp, 20, 8, 6);
  sp = drawPixel(sp, 21, 7, 6);
  sp = drawPixel(sp, 19, 7, 6);
  sp = drawPixel(sp, 20, 9, 6);
  return sp;
};

export const generateButterfly = (): PixelSprite => {
  const s = createEmptySprite(8, 6);
  s.palette = ['transparent', '#FF6B8A', '#E05575', '#FFB6C1', '#4A3528'];
  let sp = s;
  // Left wing
  sp = drawRect(sp, 0, 0, 3, 3, 1);
  sp = drawPixel(sp, 1, 2, 3);
  // Right wing
  sp = drawRect(sp, 5, 0, 3, 3, 1);
  sp = drawPixel(sp, 6, 2, 3);
  // Body
  sp = drawPixel(sp, 3, 1, 4);
  sp = drawPixel(sp, 3, 2, 4);
  sp = drawPixel(sp, 4, 1, 4);
  sp = drawPixel(sp, 4, 2, 4);
  // Bottom wing
  sp = drawRect(sp, 1, 3, 2, 3, 2);
  sp = drawRect(sp, 5, 3, 2, 3, 2);
  return sp;
};

export const generateBaseboard = (): PixelSprite => {
  const s = createEmptySprite(32, 8);
  // 0=transparent 1=woodBase 2=woodDark 3=woodLight 4=knot 5=shadow 6=highlight
  s.palette = ['transparent', '#C4956A', '#A0704A', '#D4AA80', '#8A5C38', '#604028', '#E8C8A0'];
  let sp = s;

  // Base fill
  sp = drawRect(sp, 0, 0, 32, 8, 1);
  // Top highlight strip
  sp = drawRect(sp, 0, 0, 32, 1, 6);
  // Bottom shadow strip
  sp = drawRect(sp, 0, 7, 32, 1, 5);

  // Horizontal wood grain lines with variation
  for (let y = 2; y < 7; y++) {
    for (let x = 0; x < 32; x++) {
      const grain = (x * 7 + y * 13) % 11;
      if (grain === 0 || grain === 5) {
        sp = drawPixel(sp, x, y, y < 4 ? 4 : 2);
      } else if (grain === 8) {
        sp = drawPixel(sp, x, y, 3);
      }
    }
  }

  // Wood knots (two)
  const drawKnot = (sprite: PixelSprite, kx: number, ky: number) => {
    sprite = drawPixel(sprite, kx, ky, 4);
    sprite = drawPixel(sprite, kx - 1, ky, 5);
    sprite = drawPixel(sprite, kx + 1, ky, 5);
    sprite = drawPixel(sprite, kx, ky - 1, 5);
    sprite = drawPixel(sprite, kx, ky + 1, 5);
    return sprite;
  };
  sp = drawKnot(sp, 7, 4);
  sp = drawKnot(sp, 23, 3);

  // Vertical board seams (every ~6px, subtle)
  for (let sx = 6; sx < 32; sx += 6) {
    sp = drawPixel(sp, sx, 1, 2);
    sp = drawPixel(sp, sx, 6, 2);
  }

  // Apply depth — darker at bottom
  sp = applyDepthShading(sp, 0, 0, 32, 8, 5, 1.5);

  return sp;
};

export const generateCurtains = (): PixelSprite => {
  const w = 12, h = 28;
  const s = createEmptySprite(w, h);
  // 0=transparent 1=fabricMain 2=fabricDark 3=fabricLight 4=rod 5=tie 6=foldHighlight
  s.palette = ['transparent', '#D48870', '#B06048', '#F0B8A0', '#8A5030', '#F5D080', '#F8D8C0'];
  let sp = s;

  // Curtain rod (top)
  sp = drawRect(sp, 0, 0, 12, 1, 4);
  sp = drawRect(sp, 0, 1, 12, 1, 4);
  // Rod finial (left end)
  sp = drawCircle(sp, 1, 1, 2, 4, true);

  // Main fabric body
  sp = drawRect(sp, 0, 2, 12, 26, 1);

  // Vertical fold lines
  for (let fold = 0; fold < 3; fold++) {
    const fx = 2 + fold * 4;
    sp = drawRect(sp, fx, 2, 1, 26, 2);  // dark fold shadow
    sp = drawRect(sp, fx + 1, 2, 1, 26, 6);  // highlight next to fold
  }

  // Tie-back (waist, around y=12-14)
  sp = drawRect(sp, 0, 13, 12, 2, 5);
  sp = drawPixel(sp, 1, 12, 5);
  sp = drawPixel(sp, 10, 12, 5);
  sp = drawPixel(sp, 1, 14, 5);
  sp = drawPixel(sp, 10, 14, 5);

  // Gather effect at tie (narrower at waist)
  sp = drawRect(sp, 2, 10, 8, 5, 1);
  sp = drawRect(sp, 1, 11, 10, 3, 1);

  // Bottom hem — wider, scalloped
  sp = drawRect(sp, 0, 24, 12, 4, 3);
  for (let bx = 0; bx < 12; bx += 4) {
    sp = drawPixel(sp, bx, 25, 6);
    sp = drawPixel(sp, bx + 1, 25, 6);
  }

  // Floyd dither for fabric texture
  sp = drawFloydDither(sp, 3, 3, 7, 20, 1, 2, 0.35);

  return sp;
};

export const generatePictureFrame = (): PixelSprite => {
  const w = 20, h = 16;
  const s = createEmptySprite(w, h);
  // 0=transparent 1=frame 2=frameDark 3=mat 4=skyPaint 5=hillPaint 6=treePaint 7=frameLight
  s.palette = ['transparent', '#C4956A', '#8A5C38', '#F5E0C0', '#87CEEB', '#90C868', '#4A9030', '#D4AA80'];
  let sp = s;

  // Outer frame
  sp = drawRect(sp, 0, 0, 20, 16, 1, false);
  sp = drawRect(sp, 1, 1, 18, 14, 2, false);
  // Frame highlight (top-left inner edge)
  for (let i = 1; i < 5; i++) {
    sp = drawPixel(sp, i, 1, 7);
    sp = drawPixel(sp, 1, i, 7);
  }

  // Inner mat (cream border)
  sp = drawRect(sp, 2, 2, 16, 12, 3);

  // Painting area — simple landscape
  // Sky
  sp = drawRect(sp, 3, 3, 14, 5, 4);
  // Hills
  sp = drawCircle(sp, 3, 10, 4, 5, true);
  sp = drawCircle(sp, 10, 11, 5, 5, true);
  sp = drawCircle(sp, 17, 10, 4, 5, true);
  // Foreground grass
  sp = drawRect(sp, 3, 11, 14, 3, 5);
  // Small tree
  sp = drawRect(sp, 13, 6, 2, 5, 2);
  sp = drawCircle(sp, 14, 5, 3, 6, true);
  sp = drawPixel(sp, 13, 4, 6);
  sp = drawPixel(sp, 15, 4, 6);

  // Organic texture on frame for wood feel
  sp = drawOrganicTexture(sp, 1, 1, 18, 14, 1, 7, 0.12, 77);

  return sp;
};

export const generateWindow = (): PixelSprite => {
  const w = 32, h = 28;
  const s = createEmptySprite(w, h);
  // 0=transparent 1=frameWood 2=frameDark 3=skyTop 4=skyMid 5=skyLow 6=cloud 7=sun 8=grass 9=treeGreen 10=hill
  s.palette = ['transparent', '#B07848', '#8A5C38', '#5BA0D0', '#7EC8F0', '#B8E8FF', '#FFFFFF', '#FFF8D0', '#6AB840', '#4A9030', '#90C868'];
  let sp = s;

  // Outer frame (2px thick)
  sp = drawRect(sp, 0, 0, 32, 28, 1, false);
  sp = drawRect(sp, 1, 1, 30, 26, 2, false);
  // Inner frame highlight
  sp = drawRect(sp, 2, 2, 28, 24, 1, false);

  // Cross bars (mullions) — vertical center, horizontal lower-third
  sp = drawRect(sp, 15, 2, 2, 24, 1);
  sp = drawRect(sp, 2, 14, 28, 2, 1);

  // === Top-left pane: sky + sun ===
  sp = drawRect(sp, 3, 3, 12, 11, 3);
  sp = applyDepthShading(sp, 3, 3, 12, 11, 4, 0.6);
  // Sun
  sp = drawCircle(sp, 6, 6, 3, 7, true);
  sp = drawCircle(sp, 6, 6, 2, 6, true);
  // Sun rays
  for (let i = 0; i < 4; i++) {
    const ax = 6 + Math.round(Math.cos(i * Math.PI / 2) * 4);
    const ay = 6 + Math.round(Math.sin(i * Math.PI / 2) * 4);
    sp = drawPixel(sp, ax, ay, 7);
  }

  // === Top-right pane: sky + cloud ===
  sp = drawRect(sp, 17, 3, 12, 11, 3);
  sp = applyDepthShading(sp, 17, 3, 12, 11, 5, 0.6);
  // Cloud cluster
  for (let cx = 19; cx <= 27; cx += 2) {
    for (let cy = 5; cy <= 7; cy++) {
      if ((cx + cy) % 3 !== 0) {
        sp = drawPixel(sp, cx, cy, 6);
      }
    }
  }
  sp = drawPixel(sp, 18, 6, 6);
  sp = drawPixel(sp, 20, 5, 6);
  sp = drawPixel(sp, 22, 5, 6);
  sp = drawPixel(sp, 24, 4, 6);
  sp = drawPixel(sp, 26, 6, 6);
  sp = drawPixel(sp, 28, 6, 6);

  // === Bottom-left pane: grass + hills ===
  sp = drawRect(sp, 3, 15, 12, 11, 4);  // sky mid
  sp = drawFloydDither(sp, 3, 15, 12, 11, 4, 8, 0.5);
  // Rolling hills
  sp = drawCircle(sp, 2, 24, 6, 10, true);
  sp = drawCircle(sp, 9, 25, 5, 8, true);
  // Grass blades
  for (let x = 3; x < 15; x += 2) {
    sp = drawPixel(sp, x, 22, 8);
    sp = drawPixel(sp, x + 1, 23, 9);
  }
  sp = drawRect(sp, 3, 24, 12, 3, 8);

  // === Bottom-right pane: tree + distant hill ===
  sp = drawRect(sp, 17, 15, 12, 11, 5);  // sky low
  sp = drawFloydDither(sp, 17, 15, 12, 11, 5, 4, 0.6);
  // Distant hill
  sp = drawCircle(sp, 28, 25, 7, 10, true);
  // Tree trunk
  sp = drawRect(sp, 21, 20, 2, 6, 2);
  // Tree canopy (organic circles)
  sp = drawCircle(sp, 22, 17, 4, 9, true);
  sp = drawCircle(sp, 20, 18, 3, 8, true);
  sp = drawCircle(sp, 24, 18, 3, 8, true);
  sp = drawCircle(sp, 22, 16, 3, 9, true);
  // Tree highlight
  sp = drawPixel(sp, 21, 16, 10);
  sp = drawPixel(sp, 23, 15, 10);

  // === Bird silhouette in top-left sky ===
  sp = drawPixel(sp, 8, 9, 2);
  sp = drawPixel(sp, 10, 9, 2);
  sp = drawPixel(sp, 7, 10, 2);
  sp = drawPixel(sp, 9, 10, 2);
  sp = drawPixel(sp, 11, 10, 2);

  // Frame specular highlight (top-left corner)
  for (let i = 0; i < 4; i++) {
    sp = drawPixel(sp, 1, 1 + i, 8);
    sp = drawPixel(sp, 2, 1 + i, 8);
  }

  return sp;
};

export const generateRug = (type: 'stripe' | 'diamond' | 'round' = 'stripe'): PixelSprite => {
  const w = 32, h = 16;
  const s = createEmptySprite(w, h);
  // 0=transparent 1=rugMain 2=rugDark 3=rugLight 4=rugAccent 5=fringe 6=shadow
  s.palette = ['transparent', '#E87860', '#C05840', '#F0A090', '#FFD0C0', '#F5E0C0', '#8A3020'];
  let sp = s;

  // Shadow under rug
  sp = drawRect(sp, 2, h - 1, 28, 1, 6);

  // Rug body
  sp = drawRect(sp, 1, 1, 30, 13, 1);
  // Border (2px outline)
  sp = drawRect(sp, 1, 1, 30, 13, 2, false);
  sp = drawRect(sp, 2, 2, 28, 11, 6, false);

  if (type === 'diamond') {
    // Center diamond pattern
    const cx = 16, cy = 7;
    sp = drawLine(sp, cx, 2, 1, cy, 4);
    sp = drawLine(sp, cx, 2, 30, cy, 4);
    sp = drawLine(sp, 1, cy, cx, 13, 4);
    sp = drawLine(sp, 30, cy, cx, 13, 4);
    // Inner diamond
    sp = drawLine(sp, cx, 3, cx - 4, cy, 3);
    sp = drawLine(sp, cx, 3, cx + 4, cy, 3);
    sp = drawLine(sp, cx - 4, cy, cx, 12, 3);
    sp = drawLine(sp, cx + 4, cy, cx, 12, 3);
    sp = drawCircle(sp, cx, cy, 2, 5, true);
    // Corner diamonds
    sp = drawPixel(sp, 4, 4, 4);
    sp = drawPixel(sp, 28, 4, 4);
    sp = drawPixel(sp, 4, 10, 4);
    sp = drawPixel(sp, 28, 10, 4);
  } else if (type === 'round') {
    // Concentric oval/circles
    sp = drawCircle(sp, 16, 7, 6, 4, true);
    sp = drawCircle(sp, 16, 7, 5, 4, false);
    sp = drawCircle(sp, 16, 7, 4, 3, true);
    sp = drawCircle(sp, 16, 7, 3, 5, false);
    sp = drawCircle(sp, 16, 7, 2, 5, true);
    sp = drawPixel(sp, 16, 7, 2);
    // Corner dots
    sp = drawPixel(sp, 6, 4, 3);
    sp = drawPixel(sp, 26, 4, 3);
    sp = drawPixel(sp, 6, 10, 3);
    sp = drawPixel(sp, 26, 10, 3);
  } else {
    // Stripe pattern — repeating bands
    for (let x = 3; x < 28; x += 6) {
      sp = drawRect(sp, x, 3, 3, 9, 4);
      sp = drawRect(sp, x + 2, 3, 1, 9, 2); // dark accent edge
    }
    // Horizontal accent lines
    sp = drawRect(sp, 3, 5, 25, 1, 2);
    sp = drawRect(sp, 3, 10, 25, 1, 2);
  }

  // Organic texture on rug body for fabric feel
  sp = drawOrganicTexture(sp, 3, 3, 26, 9, 1, 3, 0.15, 42);

  // Fringes (top and bottom)
  for (let x = 2; x < 30; x += 2) {
    sp = drawPixel(sp, x, 0, 5);
    sp = drawPixel(sp, x, 1, 5);
    sp = drawPixel(sp, x, 14, 5);
    sp = drawPixel(sp, x + 1, 14, 5);
  }

  return sp;
};

export const generateBookshelf = (): PixelSprite => {
  const w = 16, h = 24;
  const s = createEmptySprite(w, h);
  s.palette = ['transparent', '#C4956A', '#A0704A', '#B08050', '#FF6040', '#5DADE2', '#7EC850', '#F0C040', '#FF6B8A'];
  let sp = s;
  // Frame
  sp = drawRect(sp, 0, 0, 16, 24, 1, false);
  sp = drawRect(sp, 1, 1, 14, 22, 2);
  // Shelves
  sp = drawRect(sp, 1, 7, 15, 1, 3);
  sp = drawRect(sp, 1, 14, 15, 1, 3);
  sp = drawRect(sp, 1, 21, 15, 1, 3);
  // Books row 1
  sp = drawRect(sp, 2, 2, 2, 5, 4);   // red
  sp = drawRect(sp, 5, 3, 2, 4, 5);   // blue
  sp = drawRect(sp, 8, 2, 2, 5, 6);   // green
  sp = drawRect(sp, 11, 3, 1, 4, 7);  // yellow
  sp = drawRect(sp, 13, 2, 2, 5, 8);  // pink
  // Books row 2
  sp = drawRect(sp, 2, 9, 3, 4, 5);
  sp = drawRect(sp, 6, 10, 2, 3, 8);
  sp = drawRect(sp, 9, 9, 1, 4, 4);
  sp = drawRect(sp, 11, 9, 2, 4, 7);
  sp = drawRect(sp, 14, 10, 1, 3, 6);
  // Books row 3
  sp = drawRect(sp, 2, 16, 2, 4, 6);
  sp = drawRect(sp, 5, 17, 2, 3, 4);
  sp = drawRect(sp, 8, 16, 3, 4, 8);
  sp = drawRect(sp, 12, 16, 1, 4, 5);
  return sp;
};

export const generateChair = (): PixelSprite => {
  const w = 12, h = 16;
  const s = createEmptySprite(w, h);
  s.palette = ['transparent', '#C4956A', '#A0704A', '#D4AA80', '#8B5E3C'];
  let sp = s;
  // Backrest
  sp = drawRect(sp, 1, 1, 10, 1, 2);
  sp = drawRect(sp, 1, 1, 1, 7, 1);
  sp = drawRect(sp, 10, 1, 1, 7, 1);
  // Backrest slats
  sp = drawRect(sp, 4, 2, 1, 5, 3);
  sp = drawRect(sp, 7, 2, 1, 5, 3);
  // Seat
  sp = drawRect(sp, 1, 7, 10, 2, 1);
  sp = drawRect(sp, 2, 8, 8, 1, 3);
  // Legs
  sp = drawRect(sp, 2, 9, 1, 7, 2);
  sp = drawRect(sp, 9, 9, 1, 7, 2);
  // Seat shadow
  sp = drawRect(sp, 2, 7, 8, 1, 4);
  return sp;
};

export const generatePetHouse = (): PixelSprite => {
  const w = 20, h = 16;
  const s = createEmptySprite(w, h);
  s.palette = ['transparent', '#C4956A', '#A0704A', '#D4AA80', '#8B5E3C', '#6B4528'];
  let sp = s;
  // Walls
  sp = drawRect(sp, 2, 4, 16, 12, 1);
  sp = drawRect(sp, 3, 4, 14, 12, 3);
  // Roof (triangle)
  sp = drawPixel(sp, 9, 0, 5);
  sp = drawPixel(sp, 10, 0, 5);
  sp = drawRect(sp, 6, 1, 8, 1, 5);
  sp = drawRect(sp, 4, 2, 12, 2, 2);
  sp = drawRect(sp, 2, 4, 16, 1, 2);
  // Doorway
  sp = drawRect(sp, 8, 8, 4, 6, 4);
  sp = drawRect(sp, 8, 8, 4, 6, 5, false);
  sp = drawRect(sp, 9, 9, 2, 5, 5);
  // Roof highlight
  sp = drawPixel(sp, 7, 2, 3);
  sp = drawPixel(sp, 12, 2, 3);
  return sp;
};

// ═══════════════════════════════════════════════════════════════
// Main Pet Sprite Generator (32×32)
// ═══════════════════════════════════════════════════════════════

export const generatePetSprite = (
  species: string,
  config: PetAvatarConfig,
): PixelSprite => {
  const key = cacheKey(species, config);
  const cached = spriteCache.get(key);
  if (cached) return cached;

  const fur = FUR_PALETTES[config.color] || FUR_PALETTES.brown;
  const pal = makePalette(fur);
  const baseGen = SPECIES_SHAPES_32[species];
  if (!baseGen) return createEmptySprite(32, 32);

  let sprite = baseGen(pal);

  // Pattern overlay (uses palette index 9 = pattern color)
  if (config.pattern === 'spotted') {
    const spots = [
      [14,16],[18,17],[11,15],[16,19],[20,14],
      [10,18],[19,20],[12,21],[17,13],[14,22],
      [21,17],[9,16],
    ];
    spots.forEach(([sx, sy]) => { sprite = drawPixel(sprite, sx, sy, 9); });
  } else if (config.pattern === 'striped') {
    for (let y = 14; y < 24; y += 2) {
      sprite = drawLine(sprite, 11, y, 21, y, 9);
    }
  } else if (config.pattern === 'brindle') {
    const stripeX = [11, 13, 15, 17, 19];
    stripeX.forEach(sx => {
      for (let y = 13; y < 23; y++) {
        const offset = ((sx * 7 + y * 13) % 3) - 1;
        sprite = drawPixel(sprite, sx + offset, y, 9);
      }
    });
  } else if (config.pattern === 'merle') {
    const patches = [
      [13,15,3],[18,17,2],[11,19,2],
      [16,14,2],[14,20,3],[20,16,2],
    ];
    patches.forEach(([cx, cy, r]) => {
      sprite = drawCircle(sprite, cx, cy, r, 9, true);
      sprite = drawDitherRect(sprite, cx - r - 1, cy - r - 1, r * 2 + 3, r * 2 + 3, 9, 1, 4);
    });
  } else if (config.pattern === 'tuxedo') {
    sprite = drawRect(sprite, 11, 17, 8, 5, 8);
    sprite = drawDitherRect(sprite, 10, 16, 10, 1, 8, 1, 8);
    sprite = drawRect(sprite, 9, 22, 4, 2, 8);
    sprite = drawRect(sprite, 18, 22, 4, 2, 8);
    sprite = drawRect(sprite, 13, 11, 4, 2, 8);
  }

  // Depth shading
  sprite = applyDepthShading(sprite, 0, 0, 32, 32, 11, 1.5);
  // Edge highlight
  sprite = applyEdgeHighlight(sprite, 0, 0, 32, 32, 10, 'top-left', 0.4);

  // Accessory
  if (config.accessory === 'bow') {
    sprite.palette.push('#FF6B8A');
    const bowIdx = sprite.palette.length - 1;
    sprite = drawPixel(sprite, 8, 3, bowIdx);
    sprite = drawPixel(sprite, 9, 2, bowIdx);
    sprite = drawPixel(sprite, 10, 3, bowIdx);
    sprite = drawPixel(sprite, 9, 3, bowIdx);
  } else if (config.accessory === 'collar') {
    sprite.palette.push('#E07050');
    const colIdx = sprite.palette.length - 1;
    sprite = drawLine(sprite, 9, 14, 17, 14, colIdx);
    // Tag
    sprite.palette.push('#FFE040');
    const tagIdx = sprite.palette.length - 1;
    sprite = drawPixel(sprite, 13, 15, tagIdx);
  }

  // Cache and return
  if (spriteCache.size >= MAX_CACHE_SIZE) {
    const firstKey = spriteCache.keys().next().value;
    if (firstKey) spriteCache.delete(firstKey);
  }
  spriteCache.set(key, sprite);
  return sprite;
};

// ═══════════════════════════════════════════════════════════════
// Main Pet Sprite Generator (48×48, enhanced detail)
// ═══════════════════════════════════════════════════════════════

export const generatePetSprite48 = (
  species: string,
  config: PetAvatarConfig,
): PixelSprite => {
  const key = cacheKey(species, config);
  const cached = spriteCache48.get(key);
  if (cached) return cached;

  const fur = FUR_PALETTES[config.color] || FUR_PALETTES.brown;
  const pal = makePalette(fur);
  const baseGen = SPECIES_SHAPES_48[species];
  if (!baseGen) return createEmptySprite(48, 48);

  let sprite = baseGen(pal);

  // Pattern overlay (48×48 coordinates)
  if (config.pattern === 'spotted') {
    const spots = [
      [20,23],[26,26],[16,22],[24,28],[30,20],
      [14,27],[28,30],[18,31],[26,19],[22,32],
      [32,25],[12,24],
    ];
    spots.forEach(([sx, sy]) => { sprite = drawPixel(sprite, sx, sy, 9); });
    sprite = drawRect(sprite, 18, 22, 2, 2, 9);
    sprite = drawRect(sprite, 28, 24, 2, 2, 9);
  } else if (config.pattern === 'striped') {
    for (let y = 20; y < 36; y += 3) {
      sprite = drawLine(sprite, 15, y, 31, y, 9);
    }
  } else if (config.pattern === 'brindle') {
    const stripeX = [16, 18, 20, 22, 24, 26, 28];
    stripeX.forEach(sx => {
      for (let y = 19; y < 35; y++) {
        const offset = ((sx * 7 + y * 13) % 3) - 1;
        sprite = drawPixel(sprite, sx + offset, y, 9);
      }
    });
    sprite = drawFloydDither(sprite, 16, 19, 14, 16, 9, 1, 0.15);
  } else if (config.pattern === 'merle') {
    const patches: [number, number, number][] = [
      [19,22,4],[28,25,3],[16,28,3],
      [24,20,3],[22,30,4],[30,22,3],
    ];
    patches.forEach(([cx, cy, r]) => {
      sprite = drawCircle(sprite, cx, cy, r, 9, true);
      sprite = drawFloydDither(sprite, cx - r - 1, cy - r - 1, r * 2 + 3, r * 2 + 3, 9, 1, 0.3);
    });
  } else if (config.pattern === 'tuxedo') {
    sprite = drawRect(sprite, 16, 25, 12, 8, 8);
    sprite = drawFloydDither(sprite, 15, 24, 14, 2, 8, 1, 0.35);
    sprite = drawRect(sprite, 13, 34, 6, 3, 8);
    sprite = drawRect(sprite, 27, 34, 6, 3, 8);
    sprite = drawRect(sprite, 20, 16, 6, 3, 8);
  }

  // Depth shading
  sprite = applyDepthShading(sprite, 0, 0, 48, 48, 11, 1.5);
  // Edge highlight
  sprite = applyEdgeHighlight(sprite, 0, 0, 48, 48, 10, 'top-left', 0.4);

  // Accessory (48×48 scaled)
  if (config.accessory === 'bow') {
    sprite.palette.push('#FF6B8A');
    const bowIdx = sprite.palette.length - 1;
    sprite = drawRect(sprite, 10, 4, 2, 2, bowIdx);
    sprite = drawRect(sprite, 14, 4, 2, 2, bowIdx);
    sprite = drawPixel(sprite, 12, 3, bowIdx);
    sprite = drawPixel(sprite, 13, 4, bowIdx);
  } else if (config.accessory === 'collar') {
    sprite.palette.push('#E07050');
    const colIdx = sprite.palette.length - 1;
    sprite = drawLine(sprite, 14, 21, 26, 21, colIdx);
    sprite.palette.push('#FFE040');
    const tagIdx = sprite.palette.length - 1;
    sprite = drawRect(sprite, 19, 22, 3, 3, tagIdx);
  }

  if (spriteCache48.size >= MAX_CACHE_SIZE) {
    const firstKey = spriteCache48.keys().next().value;
    if (firstKey) spriteCache48.delete(firstKey);
  }
  spriteCache48.set(key, sprite);
  return sprite;
};

// ═══════════════════════════════════════════════════════════════
// Animation Specs (Phase 3)
// ═══════════════════════════════════════════════════════════════

const defaultTransforms = (): FrameTransform => ({
  bodyDY: 0, headDY: 0, legOffset: 0, tailSwing: 0,
  earTwitch: 0, eyes: 'open', bounceX: 0, squashY: 1,
});

export const SPECIES_ANIMATION_SPECS: Record<string, SpeciesAnimationSet> = {
  dog: {
    idle: {
      frames: 4, frameDuration: 400, loop: true,
      transforms: [
        { ...defaultTransforms(), tailSwing: -2, earTwitch: 0, eyes: 'open' },
        { ...defaultTransforms(), tailSwing: 0, earTwitch: 1, eyes: 'open' },
        { ...defaultTransforms(), tailSwing: 2, earTwitch: 0, eyes: 'half' },
        { ...defaultTransforms(), tailSwing: 0, earTwitch: -1, eyes: 'open' },
      ],
    },
    walk: {
      frames: 8, frameDuration: 150, loop: true,
      transforms: [
        { ...defaultTransforms(), frontLegRightDY: -2, backLegLeftDY: -2, bodyDY: 0, bounceX: 0, tailSwing: 1 },
        { ...defaultTransforms(), frontLegRightDY: -1, backLegLeftDY: -1, bodyDY: 0, bounceX: 2, tailSwing: 0 },
        { ...defaultTransforms(), frontLegRightDY: 0, backLegLeftDY: 0, bodyDY: -1, bounceX: 3, tailSwing: -1 },
        { ...defaultTransforms(), frontLegLeftDY: -2, backLegRightDY: -2, bodyDY: 0, bounceX: 1, tailSwing: 0 },
        { ...defaultTransforms(), frontLegLeftDY: -1, backLegRightDY: -1, bodyDY: 0, bounceX: -1, tailSwing: 1 },
        { ...defaultTransforms(), frontLegLeftDY: 0, backLegRightDY: 0, bodyDY: -1, bounceX: -2, tailSwing: 0 },
        { ...defaultTransforms(), frontLegRightDY: -3, backLegLeftDY: -3, bodyDY: 1, bounceX: -1, tailSwing: -1, squashY: 0.95 },
        { ...defaultTransforms(), frontLegLeftDY: 0, backLegRightDY: 0, bodyDY: 0, bounceX: 0, tailSwing: 0 },
      ],
    },
    sit: {
      frames: 1, frameDuration: 500, loop: true,
      transforms: [{ ...defaultTransforms(), bodyDY: 4, headDY: 1, tailSwing: 1, earTwitch: -1 }],
    },
    sleep: {
      frames: 2, frameDuration: 1200, loop: true,
      transforms: [
        { ...defaultTransforms(), bodyDY: 6, eyes: 'closed', squashY: 0.85 },
        { ...defaultTransforms(), bodyDY: 6, eyes: 'closed', squashY: 0.9, tailSwing: 1 },
      ],
    },
    eat: {
      frames: 3, frameDuration: 300, loop: true,
      transforms: [
        { ...defaultTransforms(), headDY: 2, bodyDY: 2 },
        { ...defaultTransforms(), headDY: 4, bodyDY: 3, earTwitch: -1 },
        { ...defaultTransforms(), headDY: 1, bodyDY: 1, tailSwing: 2 },
      ],
    },
    play: {
      frames: 4, frameDuration: 200, loop: true,
      transforms: [
        { ...defaultTransforms(), bounceX: 0, bodyDY: -3, squashY: 0.8, tailSwing: 2 },
        { ...defaultTransforms(), bounceX: 0, bodyDY: 0, squashY: 1.1, earTwitch: 2 },
        { ...defaultTransforms(), bounceX: 0, bodyDY: -4, squashY: 0.9, tailSwing: -2 },
        { ...defaultTransforms(), bounceX: 0, bodyDY: 0, squashY: 1.0, earTwitch: -2 },
      ],
    },
    happy: {
      frames: 2, frameDuration: 250, loop: true,
      transforms: [
        { ...defaultTransforms(), bounceX: 0, bodyDY: -2, tailSwing: 3, earTwitch: 1 },
        { ...defaultTransforms(), bounceX: 0, bodyDY: -1, tailSwing: -3, earTwitch: -1 },
      ],
    },
  },

  cat: {
    idle: {
      frames: 4, frameDuration: 500, loop: true,
      transforms: [
        { ...defaultTransforms(), tailSwing: -2, eyes: 'half' },
        { ...defaultTransforms(), tailSwing: 0, eyes: 'open' },
        { ...defaultTransforms(), tailSwing: 2, eyes: 'half' },
        { ...defaultTransforms(), tailSwing: 0, eyes: 'open', earTwitch: 1 },
      ],
    },
    walk: {
      frames: 8, frameDuration: 160, loop: true,
      transforms: [
        { ...defaultTransforms(), frontLegRightDY: -1, backLegLeftDY: -1, bodyDY: 0, bounceX: 0, tailSwing: 1 },
        { ...defaultTransforms(), frontLegRightDY: 0, backLegLeftDY: 0, bodyDY: 0, bounceX: 1, tailSwing: 2 },
        { ...defaultTransforms(), frontLegRightDY: 0, backLegLeftDY: 0, bodyDY: -1, bounceX: 2, tailSwing: 0 },
        { ...defaultTransforms(), frontLegLeftDY: -1, backLegRightDY: -1, bodyDY: 0, bounceX: 1, tailSwing: -1 },
        { ...defaultTransforms(), frontLegLeftDY: 0, backLegRightDY: 0, bodyDY: 0, bounceX: -1, tailSwing: -2 },
        { ...defaultTransforms(), frontLegLeftDY: 0, backLegRightDY: 0, bodyDY: -1, bounceX: -2, tailSwing: 0 },
        { ...defaultTransforms(), frontLegRightDY: -2, backLegLeftDY: -2, bodyDY: 1, bounceX: -1, tailSwing: 1, squashY: 0.95 },
        { ...defaultTransforms(), frontLegLeftDY: 0, backLegRightDY: 0, bodyDY: 0, bounceX: 0, tailSwing: 0 },
      ],
    },
    sit: {
      frames: 1, frameDuration: 600, loop: true,
      transforms: [{ ...defaultTransforms(), bodyDY: 3, tailSwing: 0, eyes: 'half' }],
    },
    sleep: {
      frames: 2, frameDuration: 1500, loop: true,
      transforms: [
        { ...defaultTransforms(), bodyDY: 5, eyes: 'closed', squashY: 0.8 },
        { ...defaultTransforms(), bodyDY: 5, eyes: 'closed', squashY: 0.85 },
      ],
    },
    eat: {
      frames: 3, frameDuration: 350, loop: true,
      transforms: [
        { ...defaultTransforms(), headDY: 2 },
        { ...defaultTransforms(), headDY: 3, earTwitch: -1 },
        { ...defaultTransforms(), headDY: 1, tailSwing: 1 },
      ],
    },
    play: {
      frames: 4, frameDuration: 220, loop: true,
      transforms: [
        { ...defaultTransforms(), bounceX: 0, bodyDY: -2, squashY: 0.85, tailSwing: 2 },
        { ...defaultTransforms(), bounceX: 0, bodyDY: 0, squashY: 1.05, earTwitch: 1 },
        { ...defaultTransforms(), bounceX: 0, bodyDY: -3, squashY: 0.9, tailSwing: -2 },
        { ...defaultTransforms(), bounceX: 0, bodyDY: 0, squashY: 1.0, earTwitch: -1 },
      ],
    },
    happy: {
      frames: 2, frameDuration: 280, loop: true,
      transforms: [
        { ...defaultTransforms(), bounceX: 0, bodyDY: -2, tailSwing: 3, eyes: 'half' },
        { ...defaultTransforms(), bounceX: 0, bodyDY: -1, tailSwing: -3, eyes: 'open' },
      ],
    },
  },

  rabbit: {
    idle: {
      frames: 3, frameDuration: 500, loop: true,
      transforms: [
        { ...defaultTransforms(), earTwitch: 0, eyes: 'open' },
        { ...defaultTransforms(), earTwitch: 2, eyes: 'open' },
        { ...defaultTransforms(), earTwitch: 0, eyes: 'half' },
      ],
    },
    walk: {
      frames: 8, frameDuration: 150, loop: true,
      transforms: [
        { ...defaultTransforms(), frontLegRightDY: -2, backLegLeftDY: -2, bodyDY: -1, bounceX: 0, earTwitch: 1 },
        { ...defaultTransforms(), frontLegRightDY: -1, backLegLeftDY: -1, bodyDY: 0, bounceX: 2, earTwitch: 0 },
        { ...defaultTransforms(), frontLegRightDY: 0, backLegLeftDY: 0, bodyDY: -2, bounceX: 3, earTwitch: -1, squashY: 0.9 },
        { ...defaultTransforms(), frontLegLeftDY: -2, backLegRightDY: -2, bodyDY: 0, bounceX: 1, earTwitch: 0 },
        { ...defaultTransforms(), frontLegLeftDY: -1, backLegRightDY: -1, bodyDY: -1, bounceX: -1, earTwitch: 1 },
        { ...defaultTransforms(), frontLegLeftDY: 0, backLegRightDY: 0, bodyDY: 0, bounceX: -2, earTwitch: 0 },
        { ...defaultTransforms(), frontLegRightDY: -3, backLegLeftDY: -3, bodyDY: -2, bounceX: -1, earTwitch: -1, squashY: 0.85 },
        { ...defaultTransforms(), frontLegLeftDY: 0, backLegRightDY: 0, bodyDY: 0, bounceX: 0, earTwitch: 0 },
      ],
    },
    sit: {
      frames: 1, frameDuration: 600, loop: true,
      transforms: [{ ...defaultTransforms(), bodyDY: 5, earTwitch: -1 }],
    },
    sleep: {
      frames: 2, frameDuration: 1500, loop: true,
      transforms: [
        { ...defaultTransforms(), bodyDY: 5, eyes: 'closed', earTwitch: -1, squashY: 0.85 },
        { ...defaultTransforms(), bodyDY: 5, eyes: 'closed', earTwitch: -1, squashY: 0.82 },
      ],
    },
    eat: {
      frames: 3, frameDuration: 250, loop: true,
      transforms: [
        { ...defaultTransforms(), headDY: 1, earTwitch: 1 },
        { ...defaultTransforms(), headDY: 3, earTwitch: -1 },
        { ...defaultTransforms(), headDY: 1, earTwitch: 0 },
      ],
    },
    play: {
      frames: 4, frameDuration: 200, loop: true,
      transforms: [
        { ...defaultTransforms(), bounceX: 0, bodyDY: -5, squashY: 0.75, earTwitch: 2 },
        { ...defaultTransforms(), bounceX: 0, bodyDY: 0, squashY: 1.2, earTwitch: -1 },
        { ...defaultTransforms(), bounceX: 0, bodyDY: -5, squashY: 0.8, earTwitch: 2 },
        { ...defaultTransforms(), bounceX: 0, bodyDY: 0, squashY: 1.0, earTwitch: -2 },
      ],
    },
    happy: {
      frames: 2, frameDuration: 220, loop: true,
      transforms: [
        { ...defaultTransforms(), bounceX: 0, bodyDY: -3, earTwitch: 2 },
        { ...defaultTransforms(), bounceX: 0, bodyDY: -2, earTwitch: -2 },
      ],
    },
  },

  hamster: {
    idle: {
      frames: 3, frameDuration: 450, loop: true,
      transforms: [
        { ...defaultTransforms(), eyes: 'open', squashY: 1 },
        { ...defaultTransforms(), eyes: 'half', squashY: 0.95 },
        { ...defaultTransforms(), eyes: 'open', squashY: 1 },
      ],
    },
    walk: {
      frames: 8, frameDuration: 120, loop: true,
      transforms: [
        { ...defaultTransforms(), frontLegRightDY: -1, backLegLeftDY: -1, bodyDY: 0, bounceX: 1 },
        { ...defaultTransforms(), frontLegRightDY: 0, backLegLeftDY: 0, bodyDY: 0, bounceX: 2 },
        { ...defaultTransforms(), frontLegRightDY: 0, backLegLeftDY: 0, bodyDY: -1, bounceX: 1 },
        { ...defaultTransforms(), frontLegLeftDY: -1, backLegRightDY: -1, bodyDY: 0, bounceX: 0 },
        { ...defaultTransforms(), frontLegLeftDY: 0, backLegRightDY: 0, bodyDY: 0, bounceX: -1 },
        { ...defaultTransforms(), frontLegLeftDY: 0, backLegRightDY: 0, bodyDY: 1, bounceX: -2 },
        { ...defaultTransforms(), frontLegRightDY: -1, backLegLeftDY: -1, bodyDY: 1, bounceX: -1, squashY: 0.95 },
        { ...defaultTransforms(), frontLegLeftDY: 0, backLegRightDY: 0, bodyDY: 0, bounceX: 0 },
      ],
    },
    sit: {
      frames: 1, frameDuration: 500, loop: true,
      transforms: [{ ...defaultTransforms(), bodyDY: 2, squashY: 0.9 }],
    },
    sleep: {
      frames: 2, frameDuration: 1500, loop: true,
      transforms: [
        { ...defaultTransforms(), eyes: 'closed', squashY: 0.85 },
        { ...defaultTransforms(), eyes: 'closed', squashY: 0.83 },
      ],
    },
    eat: {
      frames: 3, frameDuration: 200, loop: true,
      transforms: [
        { ...defaultTransforms(), headDY: 2 },
        { ...defaultTransforms(), headDY: 3, squashY: 0.95 },
        { ...defaultTransforms(), headDY: 1 },
      ],
    },
    play: {
      frames: 4, frameDuration: 250, loop: true,
      transforms: [
        { ...defaultTransforms(), bounceX: 0, bodyDY: -1, squashY: 0.9 },
        { ...defaultTransforms(), bounceX: 0, bodyDY: 0, squashY: 1.05 },
        { ...defaultTransforms(), bounceX: 0, bodyDY: -2, squashY: 0.9 },
        { ...defaultTransforms(), bounceX: 0, bodyDY: 0, squashY: 1.0 },
      ],
    },
    happy: {
      frames: 2, frameDuration: 250, loop: true,
      transforms: [
        { ...defaultTransforms(), bounceX: 0, bodyDY: -1 },
        { ...defaultTransforms(), bounceX: 0, bodyDY: 0, squashY: 1.05 },
      ],
    },
  },

  bird: {
    idle: {
      frames: 3, frameDuration: 400, loop: true,
      transforms: [
        { ...defaultTransforms(), bodyDY: 0, squashY: 1 },
        { ...defaultTransforms(), bodyDY: -1, squashY: 0.95 },
        { ...defaultTransforms(), bodyDY: 0, squashY: 1 },
      ],
    },
    walk: {
      frames: 8, frameDuration: 130, loop: true,
      transforms: [
        { ...defaultTransforms(), legOffset: -1, headDY: 1, bounceX: 1 },
        { ...defaultTransforms(), legOffset: 0, headDY: 0, bounceX: 2 },
        { ...defaultTransforms(), legOffset: 1, headDY: 2, bounceX: 1 },
        { ...defaultTransforms(), legOffset: 1, headDY: 1, bounceX: 0 },
        { ...defaultTransforms(), legOffset: 1, headDY: 0, bounceX: -1 },
        { ...defaultTransforms(), legOffset: 0, headDY: 0, bounceX: -2 },
        { ...defaultTransforms(), legOffset: -1, headDY: 1, bounceX: -1 },
        { ...defaultTransforms(), legOffset: 0, headDY: 0, bounceX: 0 },
      ],
    },
    sit: {
      frames: 1, frameDuration: 500, loop: true,
      transforms: [{ ...defaultTransforms(), bodyDY: 3, squashY: 0.9, eyes: 'half' }],
    },
    sleep: {
      frames: 2, frameDuration: 1500, loop: true,
      transforms: [
        { ...defaultTransforms(), eyes: 'closed', bodyDY: 3, squashY: 0.85 },
        { ...defaultTransforms(), eyes: 'closed', bodyDY: 3, squashY: 0.83 },
      ],
    },
    eat: {
      frames: 3, frameDuration: 250, loop: true,
      transforms: [
        { ...defaultTransforms(), headDY: 2 },
        { ...defaultTransforms(), headDY: 4 },
        { ...defaultTransforms(), headDY: 1 },
      ],
    },
    play: {
      frames: 4, frameDuration: 200, loop: true,
      transforms: [
        { ...defaultTransforms(), bounceX: 0, bodyDY: -3, squashY: 0.85 },
        { ...defaultTransforms(), bounceX: 0, bodyDY: 0, squashY: 1.1 },
        { ...defaultTransforms(), bounceX: 0, bodyDY: -3, squashY: 0.85 },
        { ...defaultTransforms(), bounceX: 0, bodyDY: 0, squashY: 1.0 },
      ],
    },
    happy: {
      frames: 2, frameDuration: 200, loop: true,
      transforms: [
        { ...defaultTransforms(), bounceX: 0, bodyDY: -2 },
        { ...defaultTransforms(), bounceX: 0, bodyDY: -1 },
      ],
    },
  },

  turtle: {
    idle: {
      frames: 2, frameDuration: 800, loop: true,
      transforms: [
        { ...defaultTransforms(), eyes: 'open' },
        { ...defaultTransforms(), eyes: 'half' },
      ],
    },
    walk: {
      frames: 8, frameDuration: 300, loop: true,
      transforms: [
        { ...defaultTransforms(), legOffset: -1, bounceX: 1 },
        { ...defaultTransforms(), legOffset: -1, bounceX: 2 },
        { ...defaultTransforms(), legOffset: 0, bounceX: 1 },
        { ...defaultTransforms(), legOffset: 1, bounceX: 0 },
        { ...defaultTransforms(), legOffset: 1, bounceX: -1 },
        { ...defaultTransforms(), legOffset: 1, bounceX: -2 },
        { ...defaultTransforms(), legOffset: 0, bounceX: -1 },
        { ...defaultTransforms(), legOffset: 0, bounceX: 0 },
      ],
    },
    sit: {
      frames: 1, frameDuration: 1000, loop: true,
      transforms: [{ ...defaultTransforms(), bodyDY: 2, eyes: 'closed', squashY: 0.9 }],
    },
    sleep: {
      frames: 1, frameDuration: 2000, loop: true,
      transforms: [{ ...defaultTransforms(), eyes: 'closed', bodyDY: 3, squashY: 0.85 }],
    },
    eat: {
      frames: 3, frameDuration: 500, loop: true,
      transforms: [
        { ...defaultTransforms(), headDY: 0 },
        { ...defaultTransforms(), headDY: 2 },
        { ...defaultTransforms(), headDY: 0 },
      ],
    },
    play: {
      frames: 2, frameDuration: 600, loop: true,
      transforms: [
        { ...defaultTransforms(), bounceX: 0, bodyDY: -1 },
        { ...defaultTransforms(), bounceX: 0, bodyDY: 0 },
      ],
    },
    happy: {
      frames: 2, frameDuration: 400, loop: true,
      transforms: [
        { ...defaultTransforms(), bodyDY: -1, squashY: 1.05 },
        { ...defaultTransforms(), bodyDY: 0, squashY: 1.0 },
      ],
    },
  },

  fish: {
    idle: {
      frames: 4, frameDuration: 350, loop: true,
      transforms: [
        { ...defaultTransforms(), tailSwing: -1, bodyDY: 0 },
        { ...defaultTransforms(), tailSwing: 1, bodyDY: -1 },
        { ...defaultTransforms(), tailSwing: -1, bodyDY: 0 },
        { ...defaultTransforms(), tailSwing: 1, bodyDY: 1 },
      ],
    },
    walk: {
      frames: 8, frameDuration: 150, loop: true,
      transforms: [
        { ...defaultTransforms(), tailSwing: -2, bodyDY: 0, bounceX: 2 },
        { ...defaultTransforms(), tailSwing: -1, bodyDY: 0, bounceX: 3 },
        { ...defaultTransforms(), tailSwing: 2, bodyDY: -1, bounceX: 2 },
        { ...defaultTransforms(), tailSwing: 1, bodyDY: -1, bounceX: 1 },
        { ...defaultTransforms(), tailSwing: -2, bodyDY: 0, bounceX: -1 },
        { ...defaultTransforms(), tailSwing: -1, bodyDY: 0, bounceX: -2 },
        { ...defaultTransforms(), tailSwing: 2, bodyDY: 1, bounceX: -1 },
        { ...defaultTransforms(), tailSwing: 1, bodyDY: 1, bounceX: 0 },
      ],
    },
    sit: {
      frames: 2, frameDuration: 500, loop: true,
      transforms: [
        { ...defaultTransforms(), tailSwing: -1, bodyDY: 1 },
        { ...defaultTransforms(), tailSwing: 1, bodyDY: 1 },
      ],
    },
    sleep: {
      frames: 1, frameDuration: 2000, loop: true,
      transforms: [{ ...defaultTransforms(), tailSwing: -1, bodyDY: 2, squashY: 0.9 }],
    },
    eat: {
      frames: 3, frameDuration: 300, loop: true,
      transforms: [
        { ...defaultTransforms(), headDY: 1 },
        { ...defaultTransforms(), headDY: 2, tailSwing: 1 },
        { ...defaultTransforms(), headDY: 1 },
      ],
    },
    play: {
      frames: 4, frameDuration: 200, loop: true,
      transforms: [
        { ...defaultTransforms(), bounceX: 0, bodyDY: -2, tailSwing: 2 },
        { ...defaultTransforms(), bounceX: 0, bodyDY: 2, tailSwing: -2 },
        { ...defaultTransforms(), bounceX: 0, bodyDY: -1, tailSwing: 2 },
        { ...defaultTransforms(), bounceX: 0, bodyDY: 1, tailSwing: -2 },
      ],
    },
    happy: {
      frames: 2, frameDuration: 250, loop: true,
      transforms: [
        { ...defaultTransforms(), bodyDY: -1, tailSwing: 2 },
        { ...defaultTransforms(), bodyDY: 0, tailSwing: -2 },
      ],
    },
  },
};

// ═══════════════════════════════════════════════════════════════
// Simple Frame Generator (Phase 3 compatibility)
// ═══════════════════════════════════════════════════════════════

export const generateAnimatedFrame = (
  baseSprite: PixelSprite,
  transform: FrameTransform,
): PixelSprite => {
  const { pixels, palette, width: w, height: h } = baseSprite;
  // Start with transparent canvas
  const newPixels: number[][] = Array.from({ length: h }, () => Array(w).fill(0));

  // Apply body vertical shift + bounceX
  const bodyDY = Math.round(transform.bodyDY);
  const bounceX = Math.round(transform.bounceX);

  for (let y = 0; y < h; y++) {
    const srcY = y - bodyDY;
    for (let x = 0; x < w; x++) {
      const srcX = x - bounceX;
      if (srcY >= 0 && srcY < h && srcX >= 0 && srcX < w) {
        const colorIdx = pixels[srcY][srcX];
        if (colorIdx !== 0) {
          // Skip eyes if they should be closed/half
          if (transform.eyes === 'closed' && (colorIdx === 4 || colorIdx === 5)) continue;
          newPixels[y][x] = colorIdx;
        }
      }
    }
  }

  return { pixels: newPixels, palette: [...palette], width: w, height: h };
};

// ═══════════════════════════════════════════════════════════════
// Enhanced Frame Generator V2 — supports limb animation
// ═══════════════════════════════════════════════════════════════

export const generateAnimatedFrameV2 = (
  baseSprite: PixelSprite,
  transform: FrameTransform,
  species: string,
): PixelSprite => {
  const { pixels, palette, width: w, height: h } = baseSprite;
  const dim = SPECIES_DIMENSIONS[species];
  const newPixels: number[][] = Array.from({ length: h }, () => Array(w).fill(0));

  // Body vertical shift + horizontal bounce
  const bodyDY = Math.round(transform.bodyDY);
  const bounceX = Math.round(transform.bounceX);
  // Squash/stretch
  const squash = transform.squashY ?? 1.0;
  const midY = h / 2;

  for (let y = 0; y < h; y++) {
    const srcY = y - bodyDY;
    // Apply squash: sample from vertically scaled position
    const adjustedY = Math.round(midY + (y - midY) / squash);
    const clampedSrcY = Math.max(0, Math.min(h - 1, adjustedY - bodyDY));
    for (let x = 0; x < w; x++) {
      const srcX = x - bounceX;
      if (srcX >= 0 && srcX < w) {
        const colorIdx = pixels[clampedSrcY]?.[srcX];
        if (!colorIdx || colorIdx === 0) continue;
        if (transform.eyes === 'closed' && (colorIdx === 4 || colorIdx === 5)) continue;
        if (transform.eyes === 'half' && colorIdx === 5) continue;
        newPixels[y][x] = colorIdx;
      }
    }
  }

  // Apply limb animation offsets (V2 feature)
  // Front-left leg shift
  if (transform.frontLegLeftDY && dim) {
    const fllY = Math.round(transform.frontLegLeftDY);
    const legX = Math.floor(w * 0.28);
    const legStartY = Math.floor(h * 0.87);
    for (let dy = 0; dy < dim.legLength; dy++) {
      for (let dx = 0; dx < Math.floor(w * 0.1); dx++) {
        const srcY = legStartY + dy;
        const srcX = legX + dx;
        if (srcY < h && srcX < w) {
          const colorIdx = pixels[srcY][srcX];
          if (colorIdx !== 0) {
            const targetY = legStartY + dy + fllY;
            if (targetY >= 0 && targetY < h) {
              newPixels[targetY][srcX] = colorIdx;
            }
          }
        }
      }
    }
  }

  // Back-right leg shift (opposite phase for walk)
  if (transform.backLegRightDY && dim) {
    const brrY = Math.round(transform.backLegRightDY);
    const legX = Math.floor(w * 0.65);
    const legStartY = Math.floor(h * 0.87);
    for (let dy = 0; dy < dim.legLength; dy++) {
      for (let dx = 0; dx < Math.floor(w * 0.1); dx++) {
        const srcY = legStartY + dy;
        const srcX = legX + dx;
        if (srcY < h && srcX < w) {
          const colorIdx = pixels[srcY][srcX];
          if (colorIdx !== 0) {
            const targetY = legStartY + dy + brrY;
            if (targetY >= 0 && targetY < h) {
              newPixels[targetY][srcX] = colorIdx;
            }
          }
        }
      }
    }
  }

  return { pixels: newPixels, palette: [...palette], width: w, height: h };
};

// ═══════════════════════════════════════════════════════════════
// Legacy PetAnimationSet (backward compat)
// ═══════════════════════════════════════════════════════════════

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
  const specs = SPECIES_ANIMATION_SPECS[species] || SPECIES_ANIMATION_SPECS.dog;

  const generateFrames = (spec: AnimationSpec): PixelSprite[] =>
    spec.transforms.map(t => generateAnimatedFrameV2(baseSprite, t, species));

  return {
    idle: generateFrames(specs.idle),
    walk: generateFrames(specs.walk),
    eat: generateFrames(specs.eat),
    sleep: generateFrames(specs.sleep),
    play: generateFrames(specs.play),
    happy: generateFrames(specs.happy),
  };
};

// ═══════════════════════════════════════════════════════════════
// Human Avatar Sprite (upgraded to 32×32)
// ═══════════════════════════════════════════════════════════════

const SKIN_COLORS: Record<string, string[]> = {
  fair: ['#FFE0C0', '#F5D0B0', '#E8C0A0'],
  warm: ['#FFD0A8', '#F0C098', '#E0B088'],
  tan: ['#D4A070', '#C49060', '#B08050'],
  brown: ['#A07050', '#906040', '#805030'],
  dark: ['#704030', '#603020', '#503020'],
};

const HAIR_COLORS: Record<string, string[]> = {
  '#4A3528': ['#4A3528', '#3A2520', '#5A4538', '#6A5548'],
  '#8B4513': ['#8B4513', '#7B3508', '#9B5523', '#AB6533'],
  '#2A2A2A': ['#2A2A2A', '#1A1A1A', '#3A3A3A', '#4A4A4A'],
  '#6B4F3A': ['#6B4F3A', '#5B3F2A', '#7B5F4A', '#8B6F5A'],
};

const OUTFIT_COLORS: Record<string, string[]> = {
  casual: ['#5DADE2', '#4D9ED2', '#3D8EC2', '#7DC8F2'],
  hoodie: ['#E07050', '#D06040', '#C05030', '#F09070'],
  dress: ['#FF6B8A', '#E05575', '#D04060', '#FF8BAA'],
  overalls: ['#8FBC8F', '#7FAC7F', '#6F9C6F', '#9FCC9F'],
  pajama: ['#C4B5A5', '#B4A595', '#A49585', '#D4C5B5'],
};

export const generateAvatarSprite = (config: AvatarConfig): PixelSprite => {
  const size = 32;
  const s = createEmptySprite(size, size);
  const skin = SKIN_COLORS[config.skinTone] || SKIN_COLORS.warm;
  const hairPal = HAIR_COLORS[config.hairColor] || HAIR_COLORS['#4A3528'];
  const outfitPal = OUTFIT_COLORS[config.outfit] || OUTFIT_COLORS.casual;

  let sprite = s;
  sprite.palette = ['transparent', ...skin, ...hairPal, ...outfitPal, '#1A1A1A', '#FFFFFF', '#FFB6C1'];

  const S = 1, S2 = 2, S3 = 3;       // skin: base, shadow, highlight
  const H = 4, H2 = 5, H3 = 6, H4 = 7; // hair: base, shadow, highlight, accent
  const O = 8, O2 = 9, O3 = 10, O4 = 11; // outfit: base, shadow, dark, light
  const DK = 12; // dark (pupils, eyebrows)
  const WH = 13; // white (eye whites)
  const PK = 14; // pink (blush, mouth)

  // ── Torso / Shoulders ─────────────────────────────────────
  sprite = drawRect(sprite, 6, 16, 20, 1, O2); // shoulder line
  sprite = drawRect(sprite, 7, 17, 18, 15, O);  // torso
  sprite = drawRect(sprite, 8, 18, 16, 13, O4); // torso highlight

  // ── Neck ──────────────────────────────────────────────────
  sprite = drawRect(sprite, 12, 14, 6, 3, S);
  sprite = drawRect(sprite, 13, 16, 4, 1, S2);

  // ── Head (oval) ───────────────────────────────────────────
  sprite = drawRect(sprite, 10, 3, 10, 1, S);   // top
  sprite = drawRect(sprite, 9, 4, 12, 1, S);
  sprite = drawRect(sprite, 8, 5, 14, 6, S);    // widest
  sprite = drawRect(sprite, 9, 11, 12, 2, S);   // chin
  sprite = drawRect(sprite, 10, 13, 8, 2, S);

  // ── Blush ─────────────────────────────────────────────────
  sprite = drawPixel(sprite, 9, 10, PK);
  sprite = drawPixel(sprite, 10, 10, PK);
  sprite = drawPixel(sprite, 18, 10, PK);
  sprite = drawPixel(sprite, 19, 10, PK);

  // ── Eyebrows ──────────────────────────────────────────────
  if (config.eyes === 'sleepy') {
    sprite = drawPixel(sprite, 9, 6, DK);
    sprite = drawPixel(sprite, 10, 5, DK);
    sprite = drawPixel(sprite, 11, 5, DK);
    sprite = drawPixel(sprite, 17, 5, DK);
    sprite = drawPixel(sprite, 18, 5, DK);
    sprite = drawPixel(sprite, 19, 6, DK);
  } else {
    sprite = drawRect(sprite, 9, 5, 3, 1, DK);
    sprite = drawRect(sprite, 17, 5, 3, 1, DK);
  }

  // ── Eyes ──────────────────────────────────────────────────
  switch (config.eyes) {
    case 'round':
      sprite = drawRect(sprite, 9, 6, 3, 3, WH);
      sprite = drawRect(sprite, 17, 6, 3, 3, WH);
      sprite = drawPixel(sprite, 10, 7, DK);
      sprite = drawPixel(sprite, 18, 7, DK);
      break;
    case 'big':
      sprite = drawRect(sprite, 9, 6, 3, 4, WH);
      sprite = drawRect(sprite, 17, 6, 3, 4, WH);
      sprite = drawPixel(sprite, 9, 7, DK);
      sprite = drawPixel(sprite, 18, 7, DK);
      sprite = drawPixel(sprite, 10, 6, WH); // catchlight
      sprite = drawPixel(sprite, 18, 6, WH);
      break;
    case 'sparkle':
      sprite = drawRect(sprite, 9, 6, 3, 3, WH);
      sprite = drawRect(sprite, 17, 6, 3, 3, WH);
      sprite = drawPixel(sprite, 10, 7, DK);
      sprite = drawPixel(sprite, 18, 7, DK);
      sprite = drawPixel(sprite, 10, 5, WH);
      sprite = drawPixel(sprite, 18, 5, WH);
      break;
    case 'sleepy':
      sprite = drawLine(sprite, 9, 7, 12, 7, DK);
      sprite = drawLine(sprite, 17, 7, 20, 7, DK);
      break;
    case 'pixel':
      sprite = drawPixel(sprite, 10, 7, DK);
      sprite = drawPixel(sprite, 18, 7, DK);
      break;
  }

  // ── Nose ──────────────────────────────────────────────────
  sprite = drawPixel(sprite, 14, 10, S2);
  sprite = drawPixel(sprite, 14, 11, S2);

  // ── Mouth ─────────────────────────────────────────────────
  sprite = drawPixel(sprite, 12, 12, PK);
  sprite = drawPixel(sprite, 13, 12, S2);
  sprite = drawPixel(sprite, 14, 12, S2);
  sprite = drawPixel(sprite, 15, 12, PK);

  // ── Hair ──────────────────────────────────────────────────
  switch (config.hair) {
    case 'short':
      sprite = drawRect(sprite, 7, 0, 16, 2, H);
      sprite = drawRect(sprite, 6, 2, 18, 1, H);
      sprite = drawRect(sprite, 5, 3, 2, 3, H);
      sprite = drawRect(sprite, 21, 3, 2, 3, H);
      sprite = drawPixel(sprite, 6, 5, H);
      sprite = drawPixel(sprite, 20, 5, H);
      sprite = drawPixel(sprite, 14, 1, H3);
      break;
    case 'long':
      sprite = drawRect(sprite, 7, 0, 16, 2, H);
      sprite = drawRect(sprite, 6, 2, 18, 1, H);
      sprite = drawRect(sprite, 5, 3, 2, 10, H);
      sprite = drawRect(sprite, 21, 3, 2, 10, H);
      sprite = drawRect(sprite, 6, 5, 1, 8, H2);
      sprite = drawRect(sprite, 21, 5, 1, 8, H2);
      sprite = drawPixel(sprite, 13, 2, H3);
      sprite = drawPixel(sprite, 16, 2, H3);
      break;
    case 'ponytail':
      sprite = drawRect(sprite, 7, 0, 16, 2, H);
      sprite = drawRect(sprite, 6, 2, 17, 1, H);
      sprite = drawRect(sprite, 5, 3, 2, 4, H);
      sprite = drawRect(sprite, 21, 3, 2, 4, H);
      // Ponytail right side
      sprite = drawRect(sprite, 21, 0, 5, 10, H2);
      sprite = drawRect(sprite, 22, 0, 4, 9, H3);
      sprite.palette.push('#FF6B8A');
      sprite = drawPixel(sprite, 22, 6, sprite.palette.length - 1);
      break;
    case 'bob':
      sprite = drawRect(sprite, 8, 0, 14, 2, H);
      sprite = drawRect(sprite, 6, 2, 18, 1, H);
      sprite = drawRect(sprite, 5, 3, 2, 6, H);
      sprite = drawRect(sprite, 21, 3, 2, 6, H);
      sprite = drawRect(sprite, 6, 4, 1, 4, H2);
      sprite = drawRect(sprite, 21, 4, 1, 4, H2);
      sprite = drawPixel(sprite, 7, 5, H);
      sprite = drawPixel(sprite, 20, 5, H);
      break;
    case 'messy':
      sprite = drawRect(sprite, 6, 0, 17, 1, H);
      sprite = drawRect(sprite, 5, 1, 19, 1, H);
      sprite = drawRect(sprite, 4, 2, 20, 1, H);
      sprite = drawRect(sprite, 4, 3, 2, 4, H);
      sprite = drawRect(sprite, 22, 3, 2, 4, H);
      sprite = drawPixel(sprite, 3, 2, H2);
      sprite = drawPixel(sprite, 2, 3, H2);
      sprite = drawPixel(sprite, 22, 1, H3);
      sprite = drawPixel(sprite, 20, 0, H3);
      sprite = drawPixel(sprite, 8, 0, H3);
      sprite = drawPixel(sprite, 15, 0, H3);
      break;
  }

  // ── Accessory ─────────────────────────────────────────────
  switch (config.accessory) {
    case 'glasses': {
      sprite.palette.push('#444444', '#222222');
      const gF = sprite.palette.length - 2;
      const gL = sprite.palette.length - 1;
      sprite = drawRect(sprite, 8, 5, 4, 4, gL);
      sprite = drawRect(sprite, 8, 5, 4, 4, gF, false);
      sprite = drawRect(sprite, 17, 5, 4, 4, gL);
      sprite = drawRect(sprite, 17, 5, 4, 4, gF, false);
      sprite = drawPixel(sprite, 12, 6, gF);
      sprite = drawPixel(sprite, 13, 6, gF);
      sprite = drawPixel(sprite, 7, 6, gF);
      sprite = drawPixel(sprite, 21, 6, gF);
      break;
    }
    case 'hat': {
      sprite.palette.push('#555555', '#444444');
      const hat = sprite.palette.length - 2;
      const hatB = sprite.palette.length - 1;
      sprite = drawRect(sprite, 7, 0, 16, 3, hat);
      sprite = drawRect(sprite, 5, 3, 20, 1, hatB);
      sprite = drawPixel(sprite, 10, 1, hatB);
      sprite = drawPixel(sprite, 11, 1, hatB);
      break;
    }
    case 'ribbon': {
      sprite.palette.push('#FF6B8A', '#E05575');
      const rib = sprite.palette.length - 2;
      const ribD = sprite.palette.length - 1;
      sprite = drawPixel(sprite, 6, 2, rib);
      sprite = drawPixel(sprite, 6, 3, ribD);
      sprite = drawPixel(sprite, 5, 3, rib);
      sprite = drawPixel(sprite, 22, 2, rib);
      sprite = drawPixel(sprite, 22, 3, ribD);
      sprite = drawPixel(sprite, 23, 3, rib);
      break;
    }
    case 'headphones': {
      sprite.palette.push('#555555', '#777777');
      const hp = sprite.palette.length - 2;
      const hpL = sprite.palette.length - 1;
      sprite = drawRect(sprite, 4, 5, 3, 6, hp);
      sprite = drawRect(sprite, 22, 5, 3, 6, hp);
      sprite = drawPixel(sprite, 4, 6, hpL);
      sprite = drawPixel(sprite, 22, 6, hpL);
      sprite = drawLine(sprite, 8, 1, 20, 1, hp);
      sprite = drawLine(sprite, 7, 2, 8, 1, hp);
      sprite = drawLine(sprite, 21, 2, 8, 1, hp);
      break;
    }
  }

  return sprite;
};

// ═══════════════════════════════════════════════════════════════
// Room Background Generation
// ═══════════════════════════════════════════════════════════════

export const generateRoomTileMap = (
  _width: number,
  _height: number,
  wallpaper: string,
  floor: string,
): { wallpaper: PixelSprite; floor: PixelSprite; wallTile: PixelSprite; floorTile: PixelSprite } => ({
  wallpaper: generateWallTile(wallpaper),
  floor: generateFloorTile(floor),
  wallTile: generateWallTile(wallpaper),
  floorTile: generateFloorTile(floor),
});
