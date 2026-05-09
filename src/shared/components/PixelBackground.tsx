/**
 * PixelBackground - Repeats a single sprite tile to fill an area
 */

import React from 'react';
import { View, StyleSheet } from 'react-native';
import { PixelSpriteSVG } from './PixelSpriteSVG';
import type { PixelSprite } from '@shared/utils/pixelRenderer';

interface PixelBackgroundProps {
  sprite: PixelSprite;
  width: number;
  height: number;
  tileSize?: number;
}

export const PixelBackground: React.FC<PixelBackgroundProps> = ({
  sprite,
  width,
  height,
  tileSize = 32,
}) => {
  const cols = Math.ceil(width / tileSize);
  const rows = Math.ceil(height / tileSize);

  return (
    <View style={[styles.wrap, { width, height }]}>
      {Array.from({ length: rows }).map((_, row) => (
        <View key={row} style={styles.row}>
          {Array.from({ length: cols }).map((_, col) => (
            <PixelSpriteSVG
              key={`${row}_${col}`}
              sprite={sprite}
              size={tileSize}
            />
          ))}
        </View>
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  wrap: {
    position: 'absolute',
    overflow: 'hidden',
  },
  row: {
    flexDirection: 'row',
  },
});
