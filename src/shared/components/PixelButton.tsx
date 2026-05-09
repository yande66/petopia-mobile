import React, { useState, useCallback } from 'react';
import {
  TouchableOpacity,
  StyleSheet,
  View,
  type TouchableOpacityProps,
  type ViewStyle,
} from 'react-native';
import { PixelText } from './PixelText';
import { PixelIcon, type PixelIconName } from './PixelIcon';
import { colors, spacing, radii, tokens } from '@shared/constants/theme';

type PixelButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'heart' | 'terracotta';
type PixelButtonSize = 'sm' | 'md' | 'lg' | 'xl';

interface PixelButtonProps extends Omit<TouchableOpacityProps, 'style'> {
  variant?: PixelButtonVariant;
  size?: PixelButtonSize;
  title: string;
  iconName?: PixelIconName;
  fullWidth?: boolean;
  loading?: boolean;
  style?: ViewStyle;
}

const variantConfig: Record<PixelButtonVariant, { bg: string; text: string; border: string; shadow: string }> = {
  primary: { bg: colors.wood, text: colors.textInverse, border: colors.woodDark, shadow: '#8B5E3A' },
  secondary: { bg: colors.creamDark, text: colors.textPrimary, border: colors.warmGray, shadow: '#B5A590' },
  outline: { bg: 'transparent', text: colors.wood, border: colors.wood, shadow: 'transparent' },
  ghost: { bg: 'transparent', text: colors.textSecondary, border: 'transparent', shadow: 'transparent' },
  heart: { bg: colors.heart, text: colors.textInverse, border: '#E05575', shadow: '#D04060' },
  terracotta: { bg: colors.terracotta, text: colors.textInverse, border: colors.terracottaDark, shadow: '#804030' },
};

const sizeConfig: Record<PixelButtonSize, { height: number; px: number; fontSize: number; shadowOffset: number }> = {
  sm: { height: 32, px: spacing.sm, fontSize: 12, shadowOffset: 2 },
  md: { height: 44, px: spacing.md, fontSize: 14, shadowOffset: 3 },
  lg: { height: 56, px: spacing.lg, fontSize: 16, shadowOffset: 4 },
  xl: { height: 64, px: spacing.xl, fontSize: 18, shadowOffset: 4 },
};

export const PixelButton: React.FC<PixelButtonProps> = ({
  variant = 'primary',
  size = 'md',
  title,
  iconName,
  fullWidth = false,
  loading = false,
  disabled,
  style,
  onPressIn,
  onPressOut,
  ...rest
}) => {
  const [pressed, setPressed] = useState(false);
  const vc = variantConfig[variant];
  const sc = sizeConfig[size];

  const handlePressIn = useCallback((e: any) => {
    setPressed(true);
    onPressIn?.(e);
  }, [onPressIn]);

  const handlePressOut = useCallback((e: any) => {
    setPressed(false);
    onPressOut?.(e);
  }, [onPressOut]);

  const isDisabled = disabled || loading;
  const isActive = pressed && !isDisabled;

  // Pixel-art: depressed state = remove shadow on button (no transform),
  // and shift inner content down-right (so touch target never moves)
  const buttonShadowStyle = isActive
    ? { shadowOpacity: 0, elevation: 0 }
    : {};

  return (
    <TouchableOpacity
      activeOpacity={1}
      disabled={isDisabled}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      style={[
        styles.button,
        {
          backgroundColor: isDisabled ? colors.warmGray : vc.bg,
          borderColor: isDisabled ? colors.border : vc.border,
          height: sc.height,
          paddingHorizontal: sc.px,
          alignSelf: fullWidth ? 'stretch' : 'center',
          // Pixel-art raised shadow (hidden when pressed)
          shadowColor: isDisabled ? 'transparent' : vc.shadow,
          shadowOffset: { width: sc.shadowOffset, height: sc.shadowOffset },
        },
        buttonShadowStyle,
        style,
      ]}
      {...rest}
    >
      <View style={[
        styles.content,
        isActive && { transform: [{ translateX: sc.shadowOffset }, { translateY: sc.shadowOffset }] },
      ]}>
        {iconName ? (
          <PixelIcon name={iconName} size={size === 'sm' ? 14 : size === 'lg' ? 22 : 18} />
        ) : null}
        <PixelText
          variant="body"
          color={isDisabled ? colors.textMuted : vc.text}
          style={{ fontSize: sc.fontSize }}
        >
          {loading ? '...' : title}
        </PixelText>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  button: {
    borderWidth: 2,
    borderRadius: radii.pixel,
    justifyContent: 'center',
    alignItems: 'center',
    // Pixel-art: always use solid shadow offset (no blur)
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 4,
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  icon: {
    marginRight: 2,
  },
});
