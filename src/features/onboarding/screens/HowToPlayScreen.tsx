import React from 'react';
import { View, StyleSheet } from 'react-native';
import { PixelText, PixelButton, PixelCard } from '@shared/components';
import { colors, spacing } from '@shared/constants/theme';

interface HowToPlayScreenProps {
  onNext: () => void;
}

const features = [
  { emoji: '🐕', title: '创建宠物', desc: '自由捏脸，塑造独一无二的伙伴' },
  { emoji: '🏠', title: '布置家园', desc: '装饰温馨小屋，打造专属天地' },
  { emoji: '🌳', title: '公园社交', desc: '带上宠物，结识志同道合的朋友' },
];

export const HowToPlayScreen: React.FC<HowToPlayScreenProps> = ({ onNext }) => (
  <View style={styles.page}>
    <View style={styles.header}>
      <PixelText variant="h1" color={colors.brownDark} align="center">
        虚拟宠物养成
      </PixelText>
      <PixelText variant="body" color={colors.textSecondary} align="center">
        领养属于你的像素宠物，陪伴它一起成长
      </PixelText>
    </View>

    <View style={styles.features}>
      {features.map((f, i) => (
        <PixelCard key={i} variant="elevated" style={styles.featureCard}>
          <PixelText variant="h2">{f.emoji}</PixelText>
          <PixelText variant="h3" color={colors.wood}>
            {f.title}
          </PixelText>
          <PixelText variant="body" color={colors.textSecondary} align="center">
            {f.desc}
          </PixelText>
        </PixelCard>
      ))}
    </View>

    <View style={styles.actionArea}>
      <PixelButton
        variant="primary"
        size="lg"
        title="继续了解"
        onPress={onNext}
        fullWidth
      />
      <View style={styles.dots}>
        <View style={styles.dot} />
        <View style={[styles.dot, styles.dotActive]} />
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
    paddingTop: 80,
    paddingBottom: 40,
    justifyContent: 'space-between',
  },
  header: {
    gap: spacing.sm,
    alignItems: 'center',
  },
  features: {
    gap: spacing.md,
  },
  featureCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.md,
  },
  actionArea: {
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
