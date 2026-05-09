/**
 * PixelSpriteSVG — High-performance pixel sprite renderer using react-native-svg.
 *
 * Unlike PixelSpriteView (which creates one React Native View per pixel),
 * this component groups same-color pixels into a single SVG <Path> element.
 *
 * Performance:
 *   - PixelSpriteView:  48×48 sprite = ~1,200 RN Views (layout engine overhead)
 *   - PixelSpriteSVG:   48×48 sprite = ~12 SVG Path elements (native draw calls)
 *
 * This eliminates the View explosion that causes lag and crashes.
 * react-native-svg is Expo Go compatible (no native build required).
 */

import React, { useMemo } from 'react';
import Svg, { Path } from 'react-native-svg';
import { spriteToSvgPaths } from '@shared/utils/pixelRenderer';
import type { PixelSprite } from '@shared/utils/pixelRenderer';

interface PixelSpriteSVGProps {
  sprite: PixelSprite;
  size: number;       // display size in dp
  flipX?: boolean;
}

export const PixelSpriteSVG: React.FC<PixelSpriteSVGProps> = ({
  sprite,
  size,
  flipX = false,
}) => {
  const { width, height } = sprite;
  const scale = size / width; // each pixel = scale dp

  const pathCommands = useMemo(
    () => spriteToSvgPaths(sprite, scale, flipX),
    [sprite, scale, flipX],
  );

  const svgHeight = height * scale;

  return (
    <Svg
      width={size}
      height={svgHeight}
      viewBox={`0 0 ${size} ${svgHeight}`}
    >
      {pathCommands.map((cmd, i) => (
        <Path
          key={i}
          d={cmd.pathData}
          fill={cmd.color}
        />
      ))}
    </Svg>
  );
};
