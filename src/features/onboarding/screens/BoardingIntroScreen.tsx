import React from 'react';
import { View, StyleSheet } from 'react-native';
import { PixelText, PixelButton, PixelCard } from '@shared/components';
import { colors, spacing } from '@shared/constants/theme';

interface BoardingIntroScreenProps {
  onNext: () => void;
}

export const BoardingIntroScreen: React.FC<BoardingIntroScreenProps> = ({ onNext }) => (
  <View style={styles.page}>
    <View style={styles.header}>
      <PixelText variant="h1" color={colors.brownDark} align="center">
        宠物寄养
      </PixelText>
      <PixelText variant="body" color={colors.textSecondary} align="center">
        连接现实与虚拟的养宠桥梁
      </PixelText>
    </View>

    <View style={styles.features}>
      <PixelCard variant="elevated" style={styles.card}>
        <PixelText variant="h2">🏡</PixelText>
        <View style={styles.cardText}>
          <PixelText variant="h3" color={colors.wood}>寻找寄养</PixelText>
          <PixelText variant="body" color={colors.textSecondary}>
            当你外出时，为宠物找到温暖可靠的家
          </PixelText>
        </View>
      </PixelCard>

      <PixelCard variant="elevated" style={styles.card}>
        <PixelText variant="h2">🤝</PixelText>
        <View style={styles.cardText}>
          <PixelText variant="h3" color={colors.wood}>成为寄养人</PixelText>
          <PixelText variant="body" color={colors.textSecondary}>
            用你的爱心和空间，帮助需要的宠物
          </PixelText>
        </View>
      </PixelCard>

      <PixelCard variant="elevated" style={styles.card}>
        <PixelText variant="h2">⭐</PixelText>
        <View style={styles.cardText}>
          <PixelText variant="h3" color={colors.wood}>信任评价</PixelText>
          <PixelText variant="body" color={colors.textSecondary}>
            实名认证+互评系统，让每一次寄养都安心
          </PixelText>
        </View>
      </PixelCard>
    </View>

    <View style={styles.actionArea}>
      <PixelButton
        variant="primary"
        size="lg"
        title="准备加入"
        onPress={onNext}
        fullWidth
      />
      <View style={styles.dots}>
        <View style={styles.dot} />
        <View style={styles.dot} />
        <View style={[styles.dot, styles.dotActive]} />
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
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.md,
  },
  cardText: {
    flex: 1,
    gap: 4,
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
