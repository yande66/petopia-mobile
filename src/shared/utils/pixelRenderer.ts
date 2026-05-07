/**
 * Core pixel-art rendering utilities for Skia Canvas
 * All coordinates snap to PIXEL_UNIT (4px) grid for authentic pixel look
 */

import { PIXEL_UNIT, colors } from '@shared/constants/theme';

// ── Types ────────────────────────────────────────────────────
export interface PixelRect {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface PixelColor {
  r: number;
  g: number;
  b: number;
  a?: number;
}

export interface PixelSprite {
  /** 2D array of color indices (0 = transparent) */
  pixels: number[][];
  /** Color palette (index → hex) */
  palette: string[];
  /** Sprite width in pixels */
  width: number;
  /** Sprite height in pixels */
  height: number;
}

export interface AnimationFrame {
  sprite: PixelSprite;
  duration: number; // ms per frame
}

export interface AnimationClip {
  name: string;
  frames: AnimationFrame[];
  loop: boolean;
}

// ── Color Utilities ──────────────────────────────────────────
export const hexToRgb = (hex: string): PixelColor => {
  const clean = hex.replace('#', '');
  return {
    r: parseInt(clean.slice(0, 2), 16),
    g: parseInt(clean.slice(2, 4), 16),
    b: parseInt(clean.slice(4, 6), 16),
    a: 1,
  };
};

export const rgbToHex = (r: number, g: number, b: number): string =>
  '#' + [r, g, b].map(c => Math.round(c).toString(16).padStart(2, '0')).join('');

export const lerpColor = (c1: PixelColor, c2: PixelColor, t: number): PixelColor => ({
  r: c1.r + (c2.r - c1.r) * t,
  g: c1.g + (c2.g - c1.g) * t,
  b: c1.b + (c2.b - c1.b) * t,
  a: (c1.a ?? 1) + ((c2.a ?? 1) - (c1.a ?? 1)) * t,
});

export const darkenColor = (hex: string, amount: number): string => {
  const { r, g, b } = hexToRgb(hex);
  return rgbToHex(r * (1 - amount), g * (1 - amount), b * (1 - amount));
};

export const lightenColor = (hex: string, amount: number): string => {
  const { r, g, b } = hexToRgb(hex);
  return rgbToHex(
    r + (255 - r) * amount,
    g + (255 - g) * amount,
    b + (255 - b) * amount,
  );
};

// ── Grid Snapping ────────────────────────────────────────────
export const snap = (v: number): number => Math.round(v / PIXEL_UNIT) * PIXEL_UNIT;

export const snapRect = (r: PixelRect): PixelRect => ({
  x: snap(r.x),
  y: snap(r.y),
  width: snap(r.width),
  height: snap(r.height),
});

// ── Pixel Sprite Operations ──────────────────────────────────
export const createEmptySprite = (width: number, height: number): PixelSprite => ({
  pixels: Array.from({ length: height }, () => Array(width).fill(0)),
  palette: ['transparent'],
  width,
  height,
});

export const fillSprite = (sprite: PixelSprite, colorIndex: number): PixelSprite => ({
  ...sprite,
  pixels: sprite.pixels.map(row => row.map(() => colorIndex)),
});

export const drawPixel = (
  sprite: PixelSprite,
  x: number,
  y: number,
  colorIndex: number,
): PixelSprite => {
  if (x < 0 || x >= sprite.width || y < 0 || y >= sprite.height) return sprite;
  const newPixels = sprite.pixels.map((row, py) =>
    py === y ? row.map((c, px) => (px === x ? colorIndex : c)) : [...row]
  );
  return { ...sprite, pixels: newPixels };
};

export const drawRect = (
  sprite: PixelSprite,
  rx: number,
  ry: number,
  rw: number,
  rh: number,
  colorIndex: number,
  fill = true,
): PixelSprite => {
  let result = { ...sprite, pixels: sprite.pixels.map(r => [...r]) };
  for (let y = ry; y < ry + rh && y < sprite.height; y++) {
    for (let x = rx; x < rx + rw && x < sprite.width; x++) {
      if (y < 0 || x < 0) continue;
      const isEdge = !fill && (y === ry || y === ry + rh - 1 || x === rx || x === rx + rw - 1);
      if (fill || isEdge) {
        result.pixels[y][x] = colorIndex;
      }
    }
  }
  return result;
};

export const drawLine = (
  sprite: PixelSprite,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  colorIndex: number,
): PixelSprite => {
  let result = { ...sprite, pixels: sprite.pixels.map(r => [...r]) };
  const dx = Math.abs(x2 - x1);
  const dy = Math.abs(y2 - y1);
  const sx = x1 < x2 ? 1 : -1;
  const sy = y1 < y2 ? 1 : -1;
  let err = dx - dy;
  let x = x1, y = y1;

  while (true) {
    result = drawPixel(result, x, y, colorIndex);
    if (x === x2 && y === y2) break;
    const e2 = 2 * err;
    if (e2 > -dy) { err -= dy; x += sx; }
    if (e2 < dx) { err += dx; y += sy; }
  }
  return result;
};

export const drawCircle = (
  sprite: PixelSprite,
  cx: number,
  cy: number,
  radius: number,
  colorIndex: number,
  fill = true,
): PixelSprite => {
  let result = { ...sprite, pixels: sprite.pixels.map(r => [...r]) };
  for (let y = -radius; y <= radius; y++) {
    for (let x = -radius; x <= radius; x++) {
      const dist = Math.sqrt(x * x + y * y);
      if (fill ? dist <= radius : Math.abs(dist - radius) < 1) {
        result = drawPixel(result, cx + x, cy + y, colorIndex);
      }
    }
  }
  return result;
};

// Flip sprite horizontally
export const flipSpriteH = (sprite: PixelSprite): PixelSprite => ({
  ...sprite,
  pixels: sprite.pixels.map(row => [...row].reverse()),
});

// Scale sprite by integer factor (nearest-neighbor for pixel art)
export const scaleSprite = (sprite: PixelSprite, factor: number): PixelSprite => {
  if (factor === 1) return sprite;
  const newW = sprite.width * factor;
  const newH = sprite.height * factor;
  const newPixels: number[][] = [];
  for (let y = 0; y < newH; y++) {
    const row: number[] = [];
    for (let x = 0; x < newW; x++) {
      row.push(sprite.pixels[Math.floor(y / factor)][Math.floor(x / factor)]);
    }
    newPixels.push(row);
  }
  return { ...sprite, pixels: newPixels, width: newW, height: newH };
};

// ── Skia Rendering Helpers ───────────────────────────────────
/**
 * Draw a pixel sprite to a Skia canvas at given position
 * Each sprite pixel renders as PIXEL_UNIT x PIXEL_UNIT rect on screen
 */
export interface SpriteDrawOptions {
  x: number;
  y: number;
  scale?: number;
  alpha?: number;
  flipH?: boolean;
  /** Tint color (multiplies with sprite colors) */
  tint?: string;
}

/**
 * Generate Skia draw commands for a sprite
 * Returns array of {rect, color} objects for batch rendering
 */
export const spriteToDrawCommands = (
  sprite: PixelSprite,
  options: SpriteDrawOptions,
): { rect: PixelRect; color: string }[] => {
  const { x, y, scale = 1, alpha = 1, flipH = false, tint } = options;
  const commands: { rect: PixelRect; color: string }[] = [];
  const unit = PIXEL_UNIT * scale;
  const { r: tr, g: tg, b: tb } = tint ? hexToRgb(tint) : { r: 1, g: 1, b: 1 };

  for (let py = 0; py < sprite.height; py++) {
    for (let px = 0; px < sprite.width; px++) {
      const colorIndex = sprite.pixels[py][flipH ? sprite.width - 1 - px : px];
      if (colorIndex === 0) continue; // transparent

      let color = sprite.palette[colorIndex];
      if (!color || color === 'transparent') continue;

      // Apply tint
      if (tint) {
        const c = hexToRgb(color);
        color = rgbToHex(
          Math.min(255, c.r * tr),
          Math.min(255, c.g * tg),
          Math.min(255, c.b * tb),
        );
      }

      commands.push({
        rect: snapRect({
          x: x + px * unit,
          y: y + py * unit,
          width: unit,
          height: unit,
        }),
        color,
      });
    }
  }

  return commands;
};

// ── Tile Map ─────────────────────────────────────────────────
export interface TileSet {
  tileSize: number;
  tiles: Record<string, PixelSprite>;
}

export interface TileMap {
  width: number;  // in tiles
  height: number; // in tiles
  tileSize: number;
  layers: number[][][]; // [layer][y][x] = tileIndex
  tileSet: TileSet;
}

export const tileMapToDrawCommands = (
  tileMap: TileMap,
  offsetX: number,
  offsetY: number,
): { rect: PixelRect; color: string }[] => {
  const commands: { rect: PixelRect; color: string }[] = [];
  const tSize = tileMap.tileSize * PIXEL_UNIT;

  for (let layer = 0; layer < tileMap.layers.length; layer++) {
    for (let ty = 0; ty < tileMap.height; ty++) {
      for (let tx = 0; tx < tileMap.width; tx++) {
        const tileIndex = tileMap.layers[layer]?.[ty]?.[tx];
        if (!tileIndex || tileIndex === 0) continue;

        const tileKey = `tile_${tileIndex}`;
        const tileSprite = tileMap.tileSet.tiles[tileKey];
        if (!tileSprite) continue;

        const tileCmds = spriteToDrawCommands(tileSprite, {
          x: offsetX + tx * tSize,
          y: offsetY + ty * tSize,
          scale: tileMap.tileSize / tileSprite.width,
        });
        commands.push(...tileCmds);
      }
    }
  }

  return commands;
};
