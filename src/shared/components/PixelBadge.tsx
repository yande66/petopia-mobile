import React from 'react';
import { View, StyleSheet, type ViewStyle } from 'react-native';
import { PixelText } from './PixelText';
import { colors, spacing, radii } from '@shared/constants/theme';

type BadgeVariant = 'default' | 'success' | 'warning' | 'error' | 'info' | 'heart';

interface PixelBadgeProps {
  label: string;
  variant?: BadgeVariant;
  size?: 'sm' | 'md';
  style?: ViewStyle;
}

const variantColors: Record<BadgeVariant, { bg: string; text: string; border: string }> = {
  default: { bg: colors.creamDark, text: colors.textPrimary, border: colors.border },
  success: { bg: '#E8F5E0', text: colors.grassDark, border: colors.grass },
  warning: { bg: '#FFF8E0', text: '#8B6914', border: colors.warning },
  error: { bg: '#FFF0F0', text: '#A04040', border: colors.error },
  info: { bg: '#E8F4FA', text: colors.skyDark, border: colors.sky },
  heart: { bg: '#FFF0F5', text: '#D04060', border: colors.heart },
};

export const PixelBadge: React.FC<PixelBadgeProps> = ({
  label,
  variant = 'default',
  size = 'md',
  style,
}) => {
  const vc = variantColors[variant];
  return (
    <View
      style={[
        styles.badge,
        {
          backgroundColor: vc.bg,
          borderColor: vc.border,
          paddingHorizontal: size === 'sm' ? spacing.xs : spacing.sm,
          paddingVertical: size === 'sm' ? 2 : 4,
        },
        style,
      ]}
    >
      <PixelText
        variant="caption"
        color={vc.text}
        style={{ fontSize: size === 'sm' ? 10 : 12 }}
      >
        {label}
      </PixelText>
    </View>
  );
};

const styles = StyleSheet.create({
  badge: {
    borderWidth: 1.5,
    borderRadius: radii.pixel,
    alignSelf: 'flex-start',
  },
});
