/**
 * DepthShadow — distance-aware elliptical drop shadow.
 *
 * Shadows are small and faint when the entity is near the wall (far away),
 * and larger/darker when near the viewer (close). This creates a
 * pseudo-3D depth cue on the 2.5D floor plane.
 */

import React from 'react';
import Svg, { Ellipse } from 'react-native-svg';
import { LIGHTING_COLORS } from '@shared/constants/theme';

interface DepthShadowProps {
  entityWidth: number;
  /** 0.0 = far (near wall), 1.0 = near (close to viewer) */
  depthFactor: number;
  yOffset?: number;
}

export const DepthShadow: React.FC<DepthShadowProps> = ({
  entityWidth,
  depthFactor = 0.5,
  yOffset = 0,
}) => {
  const clampedDepth = Math.max(0, Math.min(1, depthFactor));
  const rx = Math.max(4, Math.floor(entityWidth * 0.4 * (0.3 + clampedDepth * 0.7)));
  const ry = Math.max(1, Math.floor(entityWidth * 0.08 * (0.4 + clampedDepth * 0.6)));
  const opacity = 0.04 + clampedDepth * 0.16;
  const svgW = rx * 2 + 4;
  const svgH = ry * 2 + 4;
  const cx = svgW / 2;
  const cy = svgH / 2;

  return (
    <Svg
      width={svgW}
      height={svgH}
      viewBox={`0 0 ${svgW} ${svgH}`}
      style={{ marginTop: yOffset, opacity }}
    >
      <Ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill={LIGHTING_COLORS.shadow} />
    </Svg>
  );
};
