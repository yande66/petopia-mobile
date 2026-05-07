/**
 * Pixel-art utility functions
 */

import { PIXEL_UNIT } from '@shared/constants/theme';

/** Snap value to pixel grid */
export const snapToGrid = (value: number, gridSize: number = PIXEL_UNIT): number =>
  Math.round(value / gridSize) * gridSize;

/** Convert logical grid position to pixel position */
export const gridToPixel = (gridX: number, gridY: number, tileSize: number = 16): { x: number; y: number } => ({
  x: gridX * tileSize,
  y: gridY * tileSize,
});

/** Convert pixel position to logical grid position */
export const pixelToGrid = (px: number, py: number, tileSize: number = 16): { x: number; y: number } => ({
  x: Math.floor(px / tileSize),
  y: Math.floor(py / tileSize),
});

/** Generate seeded random number (mulberry32) */
export const seededRandom = (seed: number): (() => number) => {
  let s = seed | 0;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

/** Generate a random seed number */
export const generateSeed = (): number => Math.floor(Math.random() * 2147483647);

/** Linear interpolation */
export const lerp = (a: number, b: number, t: number): number => a + (b - a) * t;

/** Clamp value between min and max */
export const clamp = (value: number, min: number, max: number): number =>
  Math.min(Math.max(value, min), max);

/** Pixelate a value (round to nearest pixel unit) */
export const pixelate = (value: number): number => snapToGrid(value);

/** Create a pixel-step border path (for SVG pixel borders) */
export const createPixelBorder = (
  width: number,
  height: number,
  step: number = PIXEL_UNIT
): string => {
  const w = snapToGrid(width, step);
  const h = snapToGrid(height, step);
  const s = step;

  // Create a pixelated border path
  return `
    M ${s} 0
    L ${w - s} 0
    L ${w} ${s}
    L ${w} ${h - s}
    L ${w - s} ${h}
    L ${s} ${h}
    L 0 ${h - s}
    L 0 ${s}
    Z
  `;
};

/** Calculate pet stat decay per minute */
export const STAT_DECAY_RATE = {
  hunger: -0.1,  // Loses 0.1 hunger per minute
  mood: -0.05,   // Loses 0.05 mood per minute
  energy: +0.02, // Gains 0.02 energy per minute (resting)
} as const;

/** Calculate time-based stat changes */
export const calculateStatDecay = (
  stats: { hunger: number; mood: number; energy: number },
  minutesElapsed: number
) => ({
  hunger: clamp(stats.hunger + STAT_DECAY_RATE.hunger * minutesElapsed, 0, 100),
  mood: clamp(stats.mood + STAT_DECAY_RATE.mood * minutesElapsed, 0, 100),
  energy: clamp(stats.energy + STAT_DECAY_RATE.energy * minutesElapsed, 0, 100),
});
