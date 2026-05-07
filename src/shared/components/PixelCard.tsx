import React from 'react';
import { View, StyleSheet, type ViewProps, type ViewStyle } from 'react-native';
import { colors, spacing, radii } from '@shared/constants/theme';

interface PixelCardProps extends ViewProps {
  variant?: 'default' | 'elevated' | 'inset' | 'outlined';
  padding?: number;
  children: React.ReactNode;
  style?: ViewStyle;
}

export const PixelCard: React.FC<PixelCardProps> = ({
  variant = 'default',
  padding = spacing.md,
  children,
  style,
  ...rest
}) => (
  <View
    style={[
      styles.base,
      styles[variant],
      { padding },
      style,
    ]}
    {...rest}
  >
    {children}
  </View>
);

const styles = StyleSheet.create({
  base: {
    borderRadius: radii.md,
    borderWidth: 2,
    borderColor: colors.border,
  },
  default: {
    backgroundColor: colors.surface,
  },
  elevated: {
    backgroundColor: colors.surface,
    shadowColor: colors.shadowDark,
    shadowOffset: { width: 4, height: 4 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 6,
  },
  inset: {
    backgroundColor: colors.surfaceDark,
    borderColor: colors.creamDarker,
    shadowColor: colors.creamDark,
    shadowOffset: { width: -2, height: -2 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 0,
  },
  outlined: {
    backgroundColor: 'transparent',
    borderColor: colors.border,
    borderStyle: 'dashed',
  },
});
