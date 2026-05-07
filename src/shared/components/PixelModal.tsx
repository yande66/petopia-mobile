import React from 'react';
import {
  Modal,
  View,
  StyleSheet,
  TouchableOpacity,
  Pressable,
  type ViewStyle,
} from 'react-native';
import { PixelText } from './PixelText';
import { PixelButton } from './PixelButton';
import { colors, spacing, radii } from '@shared/constants/theme';

interface PixelModalProps {
  visible: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  primaryAction?: { label: string; onPress: () => void };
  secondaryAction?: { label: string; onPress: () => void };
  style?: ViewStyle;
}

export const PixelModal: React.FC<PixelModalProps> = ({
  visible,
  onClose,
  title,
  children,
  primaryAction,
  secondaryAction,
  style,
}) => (
  <Modal
    visible={visible}
    transparent
    animationType="fade"
    onRequestClose={onClose}
  >
    <Pressable style={styles.overlay} onPress={onClose}>
      <Pressable style={[styles.modal, style]} onPress={e => e.stopPropagation()}>
        {/* Title bar with pixel-art close button */}
        <View style={styles.titleBar}>
          <PixelText variant="h3" color={colors.textPrimary}>
            {title}
          </PixelText>
          <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
            <PixelText variant="body" color={colors.textSecondary}>
              ✕
            </PixelText>
          </TouchableOpacity>
        </View>

        {/* Content */}
        <View style={styles.content}>{children}</View>

        {/* Actions */}
        {(primaryAction || secondaryAction) ? (
          <View style={styles.actions}>
            {secondaryAction ? (
              <PixelButton
                variant="ghost"
                size="sm"
                title={secondaryAction.label}
                onPress={secondaryAction.onPress}
              />
            ) : null}
            {primaryAction ? (
              <PixelButton
                variant="primary"
                size="sm"
                title={primaryAction.label}
                onPress={primaryAction.onPress}
              />
            ) : null}
          </View>
        ) : null}
      </Pressable>
    </Pressable>
  </Modal>
);

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(74, 53, 40, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.xl,
  },
  modal: {
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    borderWidth: 3,
    borderColor: colors.border,
    width: '100%',
    maxWidth: 360,
    shadowColor: colors.shadowDark,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 10,
  },
  titleBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: spacing.md,
    borderBottomWidth: 2,
    borderBottomColor: colors.borderLight,
  },
  closeBtn: {
    width: 32,
    height: 32,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: radii.pixel,
    backgroundColor: colors.creamDark,
  },
  content: {
    padding: spacing.md,
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: spacing.sm,
    padding: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.borderLight,
  },
});
