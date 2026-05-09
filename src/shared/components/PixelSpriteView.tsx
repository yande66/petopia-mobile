/**
 * PixelSpriteView — Renders a PixelSprite (from sprite generator) as RN Views.
 *
 * Unlike PixelIcon (small fixed-grid icons), this renders arbitrary-sized
 * procedural sprites from the sprite generation pipeline.
 * Each cell is rendered as a View at PIXEL_UNIT size.
 */

import React from 'react';
import { View, StyleSheet } from 'react-native';
import { PIXEL_UNIT } from '@shared/constants/theme';
import type { PixelSprite } from '@shared/utils/pixelRenderer';

interface PixelSpriteViewProps {
  sprite: PixelSprite;
  size: number;          // display size in dp
  pixelSize?: number;    // override cell size (default: PIXEL_UNIT)
  scaleMode?: 'fit' | 'stretch';
  flipX?: boolean;       // horizontal flip (face left/right)
}

export const PixelSpriteView: React.FC<PixelSpriteViewProps> = ({
  sprite,
  size,
  pixelSize = PIXEL_UNIT,
  scaleMode = 'fit',
  flipX = false,
}) => {
  if (!sprite || !sprite.pixels || !sprite.palette) return null;

  const { pixels, palette, width: spriteW, height: spriteH } = sprite;

  // Calculate cell size — use round to minimize dead space, clamp to >= 1
  const maxDim = Math.max(spriteW, spriteH);
  const cellSize = scaleMode === 'fit'
    ? Math.max(1, Math.round(size / maxDim))
    : Math.max(1, pixelSize);

  const renderW = spriteW * cellSize;
  const renderH = spriteH * cellSize;

  return (
    <View style={[styles.wrap, { width: size, height: size }]}>
      <View style={[
        { width: renderW, height: renderH },
        flipX && { transform: [{ scaleX: -1 }] },
      ]}>
        {pixels.map((row, y) => (
          <View key={y} style={styles.row}>
            {row.map((colorIndex, x) => (
              <View
                key={x}
                style={{
                  width: cellSize,
                  height: cellSize,
                  margin: 0,
                  padding: 0,
                  borderWidth: 0,
                  backgroundColor:
                    colorIndex > 0 && colorIndex < palette.length
                      ? palette[colorIndex]
                      : 'transparent',
                }}
              />
            ))}
          </View>
        ))}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  wrap: {
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
  },
  row: {
    flexDirection: 'row',
  },
});
