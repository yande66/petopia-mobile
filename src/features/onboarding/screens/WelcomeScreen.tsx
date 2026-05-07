import React from 'react';
import { View, StyleSheet, Dimensions } from 'react-native';
import { PixelText, PixelButton } from '@shared/components';
import { colors, spacing } from '@shared/constants/theme';

const { width, height } = Dimensions.get('window');

interface WelcomeScreenProps {
  onNext: () => void;
}

export const WelcomeScreen: React.FC<WelcomeScreenProps> = ({ onNext }) => (
  <View style={styles.page}>
    <View style={styles.heroArea}>
      {/* Pixel art pet silhouettes will be rendered here */}
      <View style={styles.pixelArtPlaceholder}>
        <View style={styles.petSilhouette1} />
        <View style={styles.petSilhouette2} />
      </View>
    </View>

    <View style={styles.textArea}>
      <PixelText variant="h1" color={colors.brownDark} align="center">
        欢迎来到
      </PixelText>
      <PixelText variant="display" color={colors.wood} align="center" style={styles.title}>
        PETOPIA
      </PixelText>
      <View style={styles.subtitleBox}>
        <PixelText variant="body" color={colors.textSecondary} align="center">
          一个温馨的像素宠物世界
        </PixelText>
        <PixelText variant="body" color={colors.textSecondary} align="center">
          在这里，遇见你命中注定的伙伴
        </PixelText>
      </View>
    </View>

    <View style={styles.actionArea}>
      <PixelButton
        variant="primary"
        size="lg"
        title="开始旅程"
        onPress={onNext}
        fullWidth
      />
      <View style={styles.dots}>
        <View style={[styles.dot, styles.dotActive]} />
        <View style={styles.dot} />
        <View style={styles.dot} />
        <View style={styles.dot} />
      </View>
    </View>
  </View>
);

const styles = StyleSheet.create({
  page: {
    flex: 1,
    backgroundColor: colors.cream,
    paddingHorizontal: spacing.xl,
    justifyContent: 'space-between',
    paddingTop: height * 0.1,
    paddingBottom: height * 0.08,
  },
  heroArea: {
    flex: 2,
    justifyContent: 'center',
    alignItems: 'center',
  },
  pixelArtPlaceholder: {
    width: width * 0.7,
    height: width * 0.5,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'flex-end',
    gap: 20,
  },
  petSilhouette1: {
    width: 80,
    height: 80,
    backgroundColor: colors.woodLight,
    borderRadius: 0,
    // Pixel-art dog shape (simplified)
    borderWidth: 3,
    borderColor: colors.wood,
  },
  petSilhouette2: {
    width: 60,
    height: 60,
    backgroundColor: colors.peach,
    borderWidth: 3,
    borderColor: colors.coral,
    borderRadius: 0,
    marginBottom: 10,
  },
  textArea: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: spacing.sm,
  },
  title: {
    marginBottom: spacing.sm,
    letterSpacing: 8,
  },
  subtitleBox: {
    gap: 4,
  },
  actionArea: {
    flex: 0.5,
    gap: spacing.lg,
    alignItems: 'center',
  },
  dots: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  dot: {
    width: 8,
    height: 8,
    backgroundColor: colors.warmGray,
    borderWidth: 1,
    borderColor: colors.border,
  },
  dotActive: {
    backgroundColor: colors.wood,
    borderColor: colors.woodDark,
    width: 10,
    height: 10,
  },
});
