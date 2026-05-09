import React from 'react';
import { Text, StyleSheet, type TextProps, type TextStyle } from 'react-native';
import { colors, typography } from '@shared/constants/theme';

type PixelTextVariant = 'h1' | 'h2' | 'h3' | 'body' | 'caption' | 'label' | 'pixel' | 'md' | 'lg' | 'xs' | 'display';

interface PixelTextProps extends TextProps {
  variant?: PixelTextVariant;
  color?: string;
  align?: TextStyle['textAlign'];
  pixelFont?: boolean;
}

const variantStyles: Record<PixelTextVariant, TextStyle> = {
  h1: { fontSize: typography.fontSize.xxl, letterSpacing: 2 },
  h2: { fontSize: typography.fontSize.xl, letterSpacing: 1.5 },
  h3: { fontSize: typography.fontSize.lg, letterSpacing: 1 },
  body: { fontSize: typography.fontSize.base, letterSpacing: 0.5 },
  caption: { fontSize: typography.fontSize.xs, letterSpacing: 0.3 },
  label: { fontSize: typography.fontSize.sm, letterSpacing: 0.5, textTransform: 'uppercase' },
  pixel: { fontSize: typography.fontSize.md, letterSpacing: 1 },
  md: { fontSize: typography.fontSize.md, letterSpacing: 0.5 },
  lg: { fontSize: typography.fontSize.lg, letterSpacing: 1 },
  xs: { fontSize: typography.fontSize.xs, letterSpacing: 0.3 },
  display: { fontSize: typography.fontSize.display, letterSpacing: 2 },
};

export const PixelText: React.FC<PixelTextProps> = ({
  variant = 'body',
  color = colors.textPrimary,
  align = 'left',
  pixelFont = true,
  style,
  children,
  ...rest
}) => (
  <Text
    style={[
      styles.base,
      pixelFont && styles.pixelFont,
      variantStyles[variant],
      { color, textAlign: align },
      style,
    ]}
    {...rest}
  >
    {children}
  </Text>
);

const styles = StyleSheet.create({
  base: {
    // Pixel rendering: no antialiasing hints
    // @ts-expect-error - Web-only prop
    WebkitFontSmoothing: 'none',
  },
  pixelFont: {
    fontFamily: 'Zpix',
  },
});
