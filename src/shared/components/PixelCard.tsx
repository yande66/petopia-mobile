import React from 'react';
import { View, StyleSheet, type ViewProps, type ViewStyle } from 'react-native';
import { PixelText } from './PixelText';
import { PixelIcon, type PixelIconName } from './PixelIcon';
import { colors, spacing, radii } from '@shared/constants/theme';

interface PixelCardProps extends ViewProps {
  variant?: 'default' | 'elevated' | 'inset' | 'outlined' | 'flat';
  padding?: number;
  title?: string;
  headerIcon?: PixelIconName;
  footerActions?: React.ReactNode;
  children: React.ReactNode;
  style?: ViewStyle;
}

export const PixelCard: React.FC<PixelCardProps> = ({
  variant = 'default',
  padding = spacing.md,
  title,
  headerIcon,
  footerActions,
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
    {title ? (
      <View style={styles.header}>
        {headerIcon ? <PixelIcon name={headerIcon} size={18} /> : null}
        <PixelText variant="h3" color={colors.brownDark}>{title}</PixelText>
      </View>
    ) : null}
    {children}
    {footerActions ? (
      <View style={styles.footer}>
        {footerActions}
      </View>
    ) : null}
  </View>
);

const styles = StyleSheet.create({
  base: {
    borderRadius: radii.md,
    borderWidth: 2,
    borderColor: colors.border,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
    paddingTop: spacing.md,
    paddingBottom: 0,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
    paddingBottom: spacing.md,
    paddingTop: 0,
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
  flat: {
    backgroundColor: colors.surface,
    borderColor: colors.borderLight,
    elevation: 0,
    shadowOpacity: 0,
  },
});
