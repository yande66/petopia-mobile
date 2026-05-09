import React, { useState } from 'react';
import {
  View,
  TextInput,
  StyleSheet,
  TouchableOpacity,
  type TextInputProps,
  type ViewStyle,
} from 'react-native';
import { PixelText } from './PixelText';
import { PixelIcon, type PixelIconName } from './PixelIcon';
import { colors, spacing, radii, tokens } from '@shared/constants/theme';

interface PixelInputProps extends Omit<TextInputProps, 'style'> {
  label?: string;
  error?: string;
  hint?: string;
  iconName?: PixelIconName;
  clearButton?: boolean;
  containerStyle?: ViewStyle;
}

export const PixelInput: React.FC<PixelInputProps> = ({
  label,
  error,
  hint,
  iconName,
  clearButton = false,
  containerStyle,
  value,
  onChangeText,
  ...rest
}) => {
  const [focused, setFocused] = useState(false);

  return (
    <View style={[styles.container, containerStyle]}>
      {label ? (
        <PixelText variant="label" color={colors.textSecondary} style={styles.label}>
          {label}
        </PixelText>
      ) : null}
      <View
        style={[
          styles.inputWrapper,
          focused && styles.inputFocused,
          error ? styles.inputError : null,
        ]}
      >
        {iconName ? (
          <PixelIcon name={iconName} size={16} />
        ) : null}
        <TextInput
          style={styles.input}
          placeholderTextColor={colors.textMuted}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          value={value}
          onChangeText={onChangeText}
          {...rest}
        />
        {clearButton && value ? (
          <TouchableOpacity onPress={() => onChangeText?.('')} style={styles.clearBtn}>
            <PixelText variant="body" color={colors.textMuted}>x</PixelText>
          </TouchableOpacity>
        ) : null}
      </View>
      {hint && !error ? (
        <PixelText variant="caption" color={colors.textMuted} style={styles.hint}>
          {hint}
        </PixelText>
      ) : null}
      {error ? (
        <PixelText variant="caption" color={colors.error} style={styles.hint}>
          {error}
        </PixelText>
      ) : null}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    gap: 4,
  },
  label: {
    marginBottom: 2,
  },
  inputWrapper: {
    height: tokens.inputHeight,
    borderWidth: 2,
    borderColor: colors.border,
    borderRadius: radii.md,
    backgroundColor: colors.surface,
    paddingHorizontal: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  clearBtn: {
    width: 24,
    height: 24,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: radii.pixel,
    backgroundColor: colors.creamDark,
  },
  inputFocused: {
    borderColor: colors.wood,
    backgroundColor: colors.white,
  },
  inputError: {
    borderColor: colors.error,
    backgroundColor: '#FFF5F5',
  },
  input: {
    fontFamily: 'Zpix',
    fontSize: 14,
    color: colors.textPrimary,
    padding: 0,
  },
  hint: {
    marginTop: 2,
  },
});
