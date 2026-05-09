/**
 * Generate pixel-art PNG icons for PETOPIA
 * Creates: icon.png (1024×1024), adaptive-icon.png (1024×1024), splash.png (512×512)
 *
 * Design: A cute pixel-art dog face on cream background
 * Using raw PNG generation (no external dependencies needed)
 */
const zlib = require('zlib');
const fs = require('fs');
const path = require('path');

const assetsDir = path.join(__dirname, '..', 'assets');

// ── PNG helpers ──────────────────────────────────────────────────
function crc32(buf) {
  let crc = 0xFFFFFFFF;
  for (let i = 0; i < buf.length; i++) {
    crc ^= buf[i];
    for (let j = 0; j < 8; j++) {
      if (crc & 1) crc = (crc >>> 1) ^ 0xEDB88320;
      else crc >>>= 1;
    }
  }
  return (crc ^ 0xFFFFFFFF) >>> 0;
}

function createChunk(type, data) {
  const typeAndData = Buffer.concat([Buffer.from(type, 'ascii'), data]);
  const length = Buffer.alloc(4);
  length.writeUInt32BE(data.length);
  const crcBuf = Buffer.alloc(4);
  crcBuf.writeUInt32BE(crc32(typeAndData));
  return Buffer.concat([length, typeAndData, crcBuf]);
}

function createPNG(pixels, width, height) {
  // PNG signature
  const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);

  // IHDR
  const ihdrData = Buffer.alloc(13);
  ihdrData.writeUInt32BE(width, 0);
  ihdrData.writeUInt32BE(height, 4);
  ihdrData[8] = 8;  // bit depth
  ihdrData[9] = 6;  // color type: RGBA
  ihdrData[10] = 0; // compression
  ihdrData[11] = 0; // filter
  ihdrData[12] = 0; // interlace

  // Raw image data with filter bytes
  const rawData = Buffer.alloc(height * (1 + width * 4));
  for (let y = 0; y < height; y++) {
    rawData[y * (1 + width * 4)] = 0; // filter: none
    for (let x = 0; x < width; x++) {
      const idx = (y * width + x) * 4;
      const offset = y * (1 + width * 4) + 1 + x * 4;
      rawData[offset] = pixels[idx];     // R
      rawData[offset + 1] = pixels[idx + 1]; // G
      rawData[offset + 2] = pixels[idx + 2]; // B
      rawData[offset + 3] = pixels[idx + 3]; // A
    }
  }

  const compressed = zlib.deflateSync(rawData);

  return Buffer.concat([
    signature,
    createChunk('IHDR', ihdrData),
    createChunk('IDAT', compressed),
    createChunk('IEND', Buffer.alloc(0)),
  ]);
}

// ── Pixel art helpers ────────────────────────────────────────────
const CREAM = [0xFF, 0xF8, 0xE7, 0xFF];        // #FFF8E7 background
const BROWN = [0x8B, 0x6E, 0x4E, 0xFF];        // #8B6E4E body
const BROWN_DARK = [0x5C, 0x3D, 0x2E, 0xFF];   // #5C3D2E outline
const BROWN_LIGHT = [0xC4, 0x95, 0x6A, 0xFF];   // #C4956A highlight
const NOSE = [0x4A, 0x35, 0x28, 0xFF];         // #4A3528 nose
const EYE = [0x2E, 0x1E, 0x12, 0xFF];          // dark eye
const EYE_WHITE = [0xFF, 0xFF, 0xFF, 0xFF];    // eye white
const PINK = [0xFF, 0x6B, 0x8A, 0xFF];         // inner ear / tongue
const CHEEK = [0xFF, 0xB6, 0xC1, 0x50];        // blush (semi-transparent)

function setPx(pixels, w, x, y, color) {
  if (x < 0 || x >= w || y < 0 || y >= w) return;
  const idx = (y * w + x) * 4;
  pixels[idx] = color[0];
  pixels[idx + 1] = color[1];
  pixels[idx + 2] = color[2];
  pixels[idx + 3] = color[3];
}

function fillRect(pixels, w, x, y, rw, rh, color) {
  for (let dy = 0; dy < rh; dy++) {
    for (let dx = 0; dx < rw; dx++) {
      setPx(pixels, w, x + dx, y + dy, color);
    }
  }
}

function drawCircle(pixels, w, cx, cy, r, color) {
  for (let dy = -r; dy <= r; dy++) {
    for (let dx = -r; dx <= r; dx++) {
      if (dx * dx + dy * dy <= r * r) {
        setPx(pixels, w, cx + dx, cy + dy, color);
      }
    }
  }
}

// ── Draw dog face on icon grid ───────────────────────────────────
// Scale factor: we draw at 32×32 pixel art and scale to target size
function createPetIcon(targetSize) {
  const ART = 32; // pixel art resolution
  const SCALE = targetSize / ART;
  const pixels = new Uint8Array(targetSize * targetSize * 4);

  // Fill cream background
  for (let i = 0; i < pixels.length; i += 4) {
    pixels[i] = CREAM[0];
    pixels[i + 1] = CREAM[1];
    pixels[i + 2] = CREAM[2];
    pixels[i + 3] = CREAM[3];
  }

  // Helper to draw art-pixel at scaled coordinates
  function artRect(ax, ay, aw, ah, color) {
    fillRect(pixels, targetSize, Math.round(ax * SCALE), Math.round(ay * SCALE), Math.round(aw * SCALE), Math.round(ah * SCALE), color);
  }
  function artCircle(acx, acy, ar, color) {
    drawCircle(pixels, targetSize, Math.round(acx * SCALE), Math.round(acy * SCALE), Math.round(ar * SCALE), color);
  }

  // Body/head outline
  artCircle(16, 15, 12, BROWN_DARK);
  // Body fill
  artCircle(16, 15, 11, BROWN);
  // Inner highlight
  artCircle(16, 14, 8, BROWN_LIGHT);

  // Ears (left)
  artRect(5, 0, 6, 10, BROWN_DARK);
  artRect(6, 1, 4, 8, BROWN);
  artRect(7, 2, 2, 6, PINK);
  // Ears (right)
  artRect(21, 0, 6, 10, BROWN_DARK);
  artRect(22, 1, 4, 8, BROWN);
  artRect(23, 2, 2, 6, PINK);

  // Eyes
  artCircle(11, 13, 2.5, EYE_WHITE);
  artCircle(11, 13.5, 1.5, EYE);
  artCircle(21, 13, 2.5, EYE_WHITE);
  artCircle(21, 13.5, 1.5, EYE);

  // Eye shine
  artRect(10, 12, 1.2, 1.2, [0xFF, 0xFF, 0xFF, 0xFF]);
  artRect(20, 12, 1.2, 1.2, [0xFF, 0xFF, 0xFF, 0xFF]);

  // Nose
  artCircle(16, 18, 2, NOSE);
  artRect(15, 17, 1, 1, [0x6B, 0x4F, 0x3A, 0xFF]); // nose highlight

  // Mouth
  artRect(14, 20.5, 4, 1.2, NOSE);
  artRect(14, 20.5, 1.2, 2, NOSE);

  // Cheek blush
  artCircle(8, 17, 2, CHEEK);
  artCircle(24, 17, 2, CHEEK);

  return pixels;
}

function createSplashImage(targetSize) {
  // Simpler design: just the pet face centered, larger
  return createPetIcon(targetSize);
}

// ── Generate and save ────────────────────────────────────────────
const SIZE = 1024;
console.log(`Generating ${SIZE}×${SIZE} icon...`);
const iconPixels = createPetIcon(SIZE);
const iconPNG = createPNG(iconPixels, SIZE, SIZE);
fs.writeFileSync(path.join(assetsDir, 'icon.png'), iconPNG);
fs.writeFileSync(path.join(assetsDir, 'adaptive-icon.png'), iconPNG);
console.log(`icon.png: ${iconPNG.length} bytes`);

// Splash: 512x512 centered on cream (resizeMode: contain)
const SPLASH = 512;
console.log(`Generating ${SPLASH}×${SPLASH} splash...`);
const splashPixels = createSplashImage(SPLASH);
const splashPNG = createPNG(splashPixels, SPLASH, SPLASH);
fs.writeFileSync(path.join(assetsDir, 'splash.png'), splashPNG);
console.log(`splash.png: ${splashPNG.length} bytes`);

console.log('Done!');
