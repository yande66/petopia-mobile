/**
 * PixelShadow - Elliptical pixel-art shadow beneath entities
 * Unified shadow system: ellipse, rgba(0,0,0,0.18), positioned below-center
 */

import React from 'react';
import { StyleSheet } from 'react-native';
import Svg, { Ellipse } from 'react-native-svg';
import { LIGHTING_COLORS } from '@shared/constants/theme';

interface PixelShadowProps {
  entityWidth: number;
  entityHeight?: number;
  yOffset?: number;
}

export const PixelShadow: React.FC<PixelShadowProps> = ({
  entityWidth,
  entityHeight,
  yOffset = 0,
}) => {
  const rx = Math.max(6, Math.floor(entityWidth * 0.4));
  const ry = Math.max(2, Math.floor(entityWidth * 0.08));
  // SVG viewBox centered on the ellipse
  const svgW = rx * 2 + 4;
  const svgH = ry * 2 + 4;
  const cx = svgW / 2;
  const cy = svgH / 2;

  return (
    <Svg
      width={svgW}
      height={svgH}
      viewBox={`0 0 ${svgW} ${svgH}`}
      style={[styles.shadow, { marginTop: yOffset }]}
    >
      <Ellipse
        cx={cx}
        cy={cy}
        rx={rx}
        ry={ry}
        fill={LIGHTING_COLORS.shadow}
      />
    </Svg>
  );
};

const styles = StyleSheet.create({
  shadow: {
    alignSelf: 'center',
  },
});
