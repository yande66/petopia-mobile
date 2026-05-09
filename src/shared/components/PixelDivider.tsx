/**
 * PixelDivider - Decorative pixel-art section dividers and ornaments.
 *
 * Variants:
 * - "line"   — simple horizontal rule with pixel dots at ends
 * - "double" — two parallel lines (for major section breaks)
 * - "diamond" — centered diamond ornament (for headers/titles)
 * - "corner" — L-shaped corner accent (for card corners)
 */

import React from 'react';
import { View, StyleSheet } from 'react-native';
import { colors, PIXEL_UNIT } from '@shared/constants/theme';

interface PixelDividerProps {
  variant?: 'line' | 'double' | 'diamond' | 'corner';
  color?: string;
  inset?: number; // horizontal inset in px
}

export const PixelDivider: React.FC<PixelDividerProps> = ({
  variant = 'line',
  color = colors.border,
  inset = 0,
}) => {
  if (variant === 'diamond') {
    return (
      <View style={[styles.diamondWrap, { marginHorizontal: inset }]}>
        <View style={[styles.diamondLine, { backgroundColor: color }]} />
        <View style={styles.diamond}>
          <View style={styles.diamondRow}>
            <View style={[styles.px, { backgroundColor: 'transparent' }]} />
            <View style={[styles.px, { backgroundColor: color }]} />
            <View style={[styles.px, { backgroundColor: 'transparent' }]} />
          </View>
          <View style={styles.diamondRow}>
            <View style={[styles.px, { backgroundColor: color }]} />
            <View style={[styles.px, { backgroundColor: color }]} />
            <View style={[styles.px, { backgroundColor: color }]} />
          </View>
          <View style={styles.diamondRow}>
            <View style={[styles.px, { backgroundColor: 'transparent' }]} />
            <View style={[styles.px, { backgroundColor: color }]} />
            <View style={[styles.px, { backgroundColor: 'transparent' }]} />
          </View>
        </View>
        <View style={[styles.diamondLine, { backgroundColor: color }]} />
      </View>
    );
  }

  if (variant === 'corner') {
    return (
      <View style={styles.corner}>
        <View style={[styles.cornerH, { backgroundColor: color }]} />
        <View style={[styles.cornerV, { backgroundColor: color }]} />
      </View>
    );
  }

  if (variant === 'double') {
    return (
      <View style={[styles.container, { paddingHorizontal: inset }]}>
        <View style={[styles.line, { backgroundColor: color }]} />
        <View style={styles.gap} />
        <View style={[styles.line, { backgroundColor: color }]} />
      </View>
    );
  }

  // "line" — simple rule with end dots
  return (
    <View style={[styles.container, { paddingHorizontal: inset }]}>
      <View style={styles.lineRow}>
        <View style={[styles.dot, { backgroundColor: color }]} />
        <View style={[styles.line, { backgroundColor: color, flex: 1 }]} />
        <View style={[styles.dot, { backgroundColor: color }]} />
      </View>
    </View>
  );
};

const PX = PIXEL_UNIT;

const styles = StyleSheet.create({
  container: {
    paddingVertical: PX * 2,
  },
  lineRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: PX,
  },
  line: {
    height: 2,
    borderRadius: 0,
  },
  gap: {
    height: 2,
  },
  dot: {
    width: PX,
    height: PX,
  },
  // Diamond ornament
  diamondWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: PX * 2,
    gap: PX * 2,
  },
  diamond: {
    alignItems: 'center',
  },
  diamondRow: {
    flexDirection: 'row',
  },
  diamondLine: {
    height: 2,
    flex: 1,
  },
  px: {
    width: PX,
    height: PX,
  },
  // Corner accent
  corner: {
    width: PX * 4,
    height: PX * 4,
  },
  cornerH: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: PX,
  },
  cornerV: {
    position: 'absolute',
    top: 0,
    left: 0,
    bottom: 0,
    width: PX,
  },
});
