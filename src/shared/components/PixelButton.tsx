import React from 'react';
import {
  TouchableOpacity,
  StyleSheet,
  View,
  type TouchableOpacityProps,
  type ViewStyle,
} from 'react-native';
import { PixelText } from './PixelText';
import { colors, spacing, radii, tokens } from '@shared/constants/theme';

type PixelButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'heart';
type PixelButtonSize = 'sm' | 'md' | 'lg';

interface PixelButtonProps extends Omit<TouchableOpacityProps, 'style'> {
  variant?: PixelButtonVariant;
  size?: PixelButtonSize;
  title: string;
  icon?: string;
  fullWidth?: boolean;
  loading?: boolean;
  style?: ViewStyle;
}

const variantConfig: Record<PixelButtonVariant, { bg: string; text: string; border: string }> = {
  primary: { bg: colors.wood, text: colors.textInverse, border: colors.woodDark },
  secondary: { bg: colors.creamDark, text: colors.textPrimary, border: colors.warmGray },
  outline: { bg: 'transparent', text: colors.wood, border: colors.wood },
  ghost: { bg: 'transparent', text: colors.textSecondary, border: 'transparent' },
  heart: { bg: colors.heart, text: colors.textInverse, border: '#E05575' },
};

const sizeConfig: Record<PixelButtonSize, { height: number; px: number; fontSize: number }> = {
  sm: { height: tokens.buttonHeight * 0.75, px: spacing.sm, fontSize: 12 },
  md: { height: tokens.buttonHeight, px: spacing.md, fontSize: 14 },
  lg: { height: tokens.buttonHeight * 1.25, px: spacing.lg, fontSize: 16 },
};

export const PixelButton: React.FC<PixelButtonProps> = ({
  variant = 'primary',
  size = 'md',
  title,
  icon,
  fullWidth = false,
  loading = false,
  disabled,
  style,
  ...rest
}) => {
  const vc = variantConfig[variant];
  const sc = sizeConfig[size];

  return (
    <TouchableOpacity
      activeOpacity={0.8}
      disabled={disabled || loading}
      style={[
        styles.button,
        {
          backgroundColor: disabled ? colors.warmGray : vc.bg,
          borderColor: disabled ? colors.border : vc.border,
          height: sc.height,
          paddingHorizontal: sc.px,
          alignSelf: fullWidth ? 'stretch' : 'center',
        },
        style,
      ]}
      {...rest}
    >
      <View style={styles.content}>
        {icon ? (
          <PixelText variant="pixel" color={disabled ? colors.textMuted : vc.text} style={styles.icon}>
            {icon}
          </PixelText>
        ) : null}
        <PixelText
          variant="body"
          color={disabled ? colors.textMuted : vc.text}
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
    // Pixel-art: sharp shadows, no blur
    shadowColor: colors.shadow,
    shadowOffset: { width: 3, height: 3 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 3,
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
