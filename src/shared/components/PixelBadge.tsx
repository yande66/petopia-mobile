import React from 'react';
import { View, StyleSheet, type ViewStyle } from 'react-native';
import { PixelText } from './PixelText';
import { PixelIcon, type PixelIconName } from './PixelIcon';
import { colors, spacing, radii } from '@shared/constants/theme';

type BadgeVariant = 'default' | 'success' | 'warning' | 'error' | 'info' | 'heart' | 'neutral';

interface PixelBadgeProps {
  label: string;
  variant?: BadgeVariant;
  size?: 'sm' | 'md';
  iconName?: PixelIconName;
  style?: ViewStyle;
}

const variantColors: Record<BadgeVariant, { bg: string; text: string; border: string }> = {
  default: { bg: colors.creamDark, text: colors.textPrimary, border: colors.border },
  success: { bg: '#E8F5E0', text: colors.grassDark, border: colors.grass },
  warning: { bg: '#FFF8E0', text: '#8B6914', border: colors.warning },
  error: { bg: '#FFF0F0', text: '#A04040', border: colors.error },
  info: { bg: '#E8F4FA', text: colors.skyDark, border: colors.sky },
  heart: { bg: '#FFF0F5', text: '#D04060', border: colors.heart },
  neutral: { bg: colors.creamDark, text: colors.textSecondary, border: colors.border },
};

export const PixelBadge: React.FC<PixelBadgeProps> = ({
  label,
  variant = 'default',
  size = 'md',
  iconName,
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
      {iconName ? (
        <PixelIcon name={iconName} size={size === 'sm' ? 12 : 16} />
      ) : null}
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
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    borderWidth: 1.5,
    borderRadius: radii.pixel,
    alignSelf: 'flex-start',
  },
});
