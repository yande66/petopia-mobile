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

// ── Dithering ──────────────────────────────────────────────────
const BAYER_2X2 = [
  [0, 2],
  [3, 1],
];

const BAYER_4X4 = [
  [ 0,  8,  2, 10],
  [12,  4, 14,  6],
  [ 3, 11,  1,  9],
  [15,  7, 13,  5],
];

/** Draw a dithered rect alternating between colorA and colorB using a Bayer matrix */
export const drawDitherRect = (
  sprite: PixelSprite,
  rx: number,
  ry: number,
  rw: number,
  rh: number,
  colorA: number,
  colorB: number,
  threshold = 8, // 0-16, higher = more colorB
): PixelSprite => {
  let result = { ...sprite, pixels: sprite.pixels.map(r => [...r]) };
  for (let y = ry; y < ry + rh && y < sprite.height; y++) {
    for (let x = rx; x < rx + rw && x < sprite.width; x++) {
      if (y < 0 || x < 0) continue;
      const bayer = BAYER_4X4[y % 4][x % 4];
      result.pixels[y][x] = bayer < threshold ? colorA : colorB;
    }
  }
  return result;
};

/** Draw noise-grain texture on a region for surface detail */
export const drawNoiseGrain = (
  sprite: PixelSprite,
  rx: number,
  ry: number,
  rw: number,
  rh: number,
  colorIndex: number,
  density = 0.15, // fraction of pixels to fill
  seed = 0,
): PixelSprite => {
  let result = { ...sprite, pixels: sprite.pixels.map(r => [...r]) };
  for (let y = ry; y < ry + rh && y < sprite.height; y++) {
    for (let x = rx; x < rx + rw && x < sprite.width; x++) {
      if (y < 0 || x < 0) continue;
      // Deterministic pseudo-random based on position + seed
      const pseudo = (((x * 374761393 + y * 668265263 + seed * 1274126177) & 0x7fffffff) / 0x7fffffff);
      if (pseudo < density) {
        result.pixels[y][x] = colorIndex;
      }
    }
  }
  return result;
};

// ── Floyd-Steinberg Dithering ──────────────────────────────────
/**
 * Floyd-Steinberg error-diffusion dither between two palette indices.
 * Produces more natural, less grid-like dithering than ordered Bayer.
 * Used for atmospheric gradients (skies, light beams, shadows).
 */
export const drawFloydDither = (
  sprite: PixelSprite,
  rx: number,
  ry: number,
  rw: number,
  rh: number,
  colorA: number,
  colorB: number,
  threshold: number, // 0.0-1.0, fraction of colorB (higher = more B)
): PixelSprite => {
  let result = { ...sprite, pixels: sprite.pixels.map(r => [...r]) };
  // Simple error-diffusion: for each pixel, determine A/B based on threshold + accumulated error
  const errors: number[][] = Array.from({ length: rh + 2 }, () => new Array(rw + 2).fill(0));

  for (let dy = 0; dy < rh; dy++) {
    for (let dx = 0; dx < rw; dx++) {
      const y = ry + dy;
      const x = rx + dx;
      if (y < 0 || y >= sprite.height || x < 0 || x >= sprite.width) continue;

      const adjustedThreshold = threshold + errors[dy][dx] * 0.3;
      const useColorB = adjustedThreshold > 0.5;
      result.pixels[y][x] = useColorB ? colorB : colorA;

      const error = (useColorB ? 1 : 0) - adjustedThreshold;
      // Distribute error to neighbors (Floyd-Steinberg weights)
      errors[dy][dx + 1] += error * (7 / 16);
      errors[dy + 1][dx] += error * (5 / 16);
      if (dx > 0) errors[dy + 1][dx - 1] += error * (3 / 16);
      errors[dy + 1][dx + 1] += error * (1 / 16);
    }
  }
  return result;
};

// ── Organic Texture ────────────────────────────────────────────
/**
 * Perlin-like organic texture using layered sinusoidal noise.
 * Creates natural-looking fur, cloud, and terrain textures.
 */
export const drawOrganicTexture = (
  sprite: PixelSprite,
  rx: number,
  ry: number,
  rw: number,
  rh: number,
  baseColor: number,
  variationColor: number,
  density = 0.4,
  seed = 0,
): PixelSprite => {
  let result = { ...sprite, pixels: sprite.pixels.map(r => [...r]) };
  // Multi-octave noise: combine 3 spatial frequencies
  const noise = (x: number, y: number): number => {
    const f1 = Math.sin((x * 12.9898 + y * 78.233 + seed * 437.58)) * 0.5;
    const f2 = Math.sin((x * 23.451 + y * 45.672 + seed * 837.12) * 2.3) * 0.3;
    const f3 = Math.sin((x * 37.123 + y * 17.894 + seed * 237.45) * 4.1) * 0.2;
    return (f1 + f2 + f3 + 1) / 2; // normalize to 0-1
  };

  for (let dy = 0; dy < rh; dy++) {
    for (let dx = 0; dx < rw; dx++) {
      const y = ry + dy;
      const x = rx + dx;
      if (y < 0 || y >= sprite.height || x < 0 || x >= sprite.width) continue;
      const n = noise(x, y);
      if (n > 1 - density) {
        result.pixels[y][x] = variationColor;
      } else if (n < density * 0.3) {
        result.pixels[y][x] = baseColor;
      }
      // else leave existing pixel
    }
  }
  return result;
};

// ── Depth Shading ──────────────────────────────────────────────
/**
 * Apply top-to-bottom depth shading by blending toward a darker color.
 * Creates atmospheric depth: top remains base, bottom gets shadow.
 */
export const applyDepthShading = (
  sprite: PixelSprite,
  rx: number,
  ry: number,
  rw: number,
  rh: number,
  shadowColor: number,
  falloff: number, // 0.0-1.0, how quickly shadow intensifies toward bottom
): PixelSprite => {
  let result = { ...sprite, pixels: sprite.pixels.map(r => [...r]) };
  for (let dy = 0; dy < rh; dy++) {
    const depth = Math.pow(dy / rh, falloff); // 0 at top, 1 at bottom
    if (depth < 0.05) continue; // skip top row (no shadow)
    for (let dx = 0; dx < rw; dx++) {
      const y = ry + dy;
      const x = rx + dx;
      if (y < 0 || y >= sprite.height || x < 0 || x >= sprite.width) continue;
      // Only shade non-transparent pixels
      if (result.pixels[y][x] !== 0) {
        // Floyd-like decision: apply shadowColor based on depth probability
        const useShadow = (Math.sin(x * 7.3 + y * 13.7) * 0.5 + 0.5) < depth;
        if (useShadow) {
          result.pixels[y][x] = shadowColor;
        }
      }
    }
  }
  return result;
};

// ── Edge Highlight ─────────────────────────────────────────────
/**
 * Apply edge highlight to simulate light hitting surfaces from one direction.
 * Scans for edges (transparent→opaque transitions) and adds highlight.
 */
export const applyEdgeHighlight = (
  sprite: PixelSprite,
  rx: number,
  ry: number,
  rw: number,
  rh: number,
  highlightColor: number,
  lightFrom: 'top-left' | 'top-right' = 'top-left',
  intensity = 0.6,
): PixelSprite => {
  let result = { ...sprite, pixels: sprite.pixels.map(r => [...r]) };
  const checkDirs = lightFrom === 'top-left'
    ? [[-1, 0], [0, -1]]  // highlight left and top edges
    : [[1, 0], [0, -1]];  // highlight right and top edges

  for (let dy = 0; dy < rh; dy++) {
    for (let dx = 0; dx < rw; dx++) {
      const y = ry + dy;
      const x = rx + dx;
      if (y < 0 || y >= sprite.height || x < 0 || x >= sprite.width) continue;
      if (result.pixels[y][x] === 0) continue; // skip transparent

      // Check if this pixel borders a transparent pixel in the light direction
      for (const [cdx, cdy] of checkDirs) {
        const cx = x + cdx;
        const cy = y + cdy;
        if (cx < 0 || cx >= sprite.width || cy < 0 || cy >= sprite.height) continue;
        if (sprite.pixels[cy][cx] === 0) {
          // Edge found — apply highlight with probability = intensity
          const hash = ((x * 17 + y * 31) & 0x7fffffff) / 0x7fffffff;
          if (hash < intensity) {
            result.pixels[y][x] = highlightColor;
          }
          break;
        }
      }
    }
  }
  return result;
};

/** Generate a new palette index by blending two existing palette entries */
export const blendToPalette = (palette: string[], colorA: number, colorB: number, t: number): string => {
  const a = hexToRgb(palette[colorA] || '#000');
  const b = hexToRgb(palette[colorB] || '#FFF');
  return rgbToHex(
    Math.round(a.r + (b.r - a.r) * t),
    Math.round(a.g + (b.g - a.g) * t),
    Math.round(a.b + (b.b - a.b) * t),
  );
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

// ── SVG Path Converter (run-length encoded, one Path per palette color) ─
export interface SvgPathCommand {
  color: string;
  pathData: string;
}

/**
 * Convert a PixelSprite to SVG path commands.
 * Pixels of the same color are run-length encoded into horizontal strips,
 * then all strips of a color are merged into a single <Path d="..." />.
 *
 * A 48×48 sprite with 12 non-transparent colors → 12 SVG Path elements.
 * This replaces 1,200+ individual View elements with 12 native SVG nodes.
 */
export const spriteToSvgPaths = (
  sprite: PixelSprite,
  scale: number = 1,
  flipH: boolean = false,
): SvgPathCommand[] => {
  const { width, height, pixels, palette } = sprite;
  const groups = new Map<number, string[]>(); // colorIndex → path segments

  for (let row = 0; row < height; row++) {
    let col = 0;
    while (col < width) {
      const sourceCol = flipH ? width - 1 - col : col;
      const colorIdx = pixels[row][sourceCol];

      if (colorIdx === 0) {
        col++;
        continue;
      }

      // Find run length of consecutive same-color pixels in this row
      let runEnd = col + 1;
      while (runEnd < width) {
        const sourceEnd = flipH ? width - 1 - runEnd : runEnd;
        if (pixels[row][sourceEnd] !== colorIdx) break;
        runEnd++;
      }

      const runLen = runEnd - col;
      const x = col * scale;
      const y = row * scale;
      const w = runLen * scale;
      const h = scale;

      // Emit a single M...h...v...h...Z rect
      const seg = `M${x},${y}h${w}v${h}h${-w}Z`;
      const existing = groups.get(colorIdx);
      if (existing) {
        existing.push(seg);
      } else {
        groups.set(colorIdx, [seg]);
      }

      col = runEnd;
    }
  }

  // Merge same-color paths into single path data string, convert color index to hex
  const result: SvgPathCommand[] = [];
  groups.forEach((segments, colorIdx) => {
    const color = palette[colorIdx];
    if (!color || color === 'transparent') return;
    result.push({ color, pathData: segments.join('') });
  });

  return result;
};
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

