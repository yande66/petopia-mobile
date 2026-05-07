import React from 'react';
import { View, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { PixelText, PixelButton, PixelCard, PixelBadge } from '@shared/components';
import { colors, spacing } from '@shared/constants/theme';
import type { BoardingListing } from '@shared/types';

const MOCK_LISTINGS: (BoardingListing & { userName: string; rating: number })[] = [
  {
    id: 'bl1', userId: 'u1', type: 'offer', userName: '猫咪专家', rating: 4.8,
    petInfo: { species: 'cat', breed: '不限', age: 0, size: 'small', temperament: '温顺' },
    location: '上海市浦东新区', dateRange: { start: '2026-06-01', end: '2026-06-15' },
    requirements: { hasExperience: true, hasYard: false, noOtherPets: false, canMedicate: true },
    status: 'active', createdAt: '2026-05-01',
  },
  {
    id: 'bl2', userId: 'u2', type: 'request', userName: '出差达人', rating: 4.5,
    petInfo: { species: 'dog', breed: '金毛', age: 2, size: 'large', temperament: '活泼友善' },
    location: '北京市朝阳区', dateRange: { start: '2026-06-10', end: '2026-06-20' },
    requirements: { hasExperience: true, hasYard: true, noOtherPets: true, canMedicate: false },
    status: 'active', createdAt: '2026-05-02',
  },
];

interface BoardingHomeScreenProps {
  navigation: any;
}

export const BoardingHomeScreen: React.FC<BoardingHomeScreenProps> = ({ navigation }) => (
  <ScrollView style={styles.container} contentContainerStyle={styles.scrollContent}>
    {/* Header */}
    <View style={styles.header}>
      <PixelText variant="h1" color={colors.brownDark}>
        宠物寄养
      </PixelText>
      <PixelText variant="body" color={colors.textSecondary}>
        连接现实与虚拟的养宠桥梁
      </PixelText>
    </View>

    {/* Quick Actions */}
    <View style={styles.quickActions}>
      <TouchableOpacity
        style={styles.quickActionCard}
        onPress={() => navigation.navigate('PostBoarding', { type: 'offer' })}
      >
        <PixelText variant="h1">🏡</PixelText>
        <PixelText variant="body" color={colors.wood}>提供寄养</PixelText>
        <PixelText variant="caption" color={colors.textMuted}>我帮忙照顾宠物</PixelText>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.quickActionCard}
        onPress={() => navigation.navigate('PostBoarding', { type: 'request' })}
      >
        <PixelText variant="h1">🔍</PixelText>
        <PixelText variant="body" color={colors.wood}>寻找寄养</PixelText>
        <PixelText variant="caption" color={colors.textMuted}>我需要靠谱寄养人</PixelText>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.quickActionCard}
        onPress={() => navigation.navigate('Certify')}
      >
        <PixelText variant="h1">✅</PixelText>
        <PixelText variant="body" color={colors.wood}>实名认证</PixelText>
        <PixelText variant="caption" color={colors.textMuted}>提升信任度</PixelText>
      </TouchableOpacity>
    </View>

    {/* Listings */}
    <View style={styles.sectionHeader}>
      <PixelText variant="h2" color={colors.brownDark}>最新发布</PixelText>
      <View style={styles.filterTabs}>
        {['全部', '可寄养', '需寄养'].map((tab, i) => (
          <TouchableOpacity key={i} style={[styles.filterTab, i === 0 && styles.filterTabActive]}>
            <PixelText variant="caption" color={i === 0 ? colors.textInverse : colors.textSecondary}>
              {tab}
            </PixelText>
          </TouchableOpacity>
        ))}
      </View>
    </View>

    {MOCK_LISTINGS.map((listing) => (
      <PixelCard key={listing.id} variant="elevated" style={styles.listingCard}>
        <View style={styles.listingHeader}>
          <View style={styles.listingUser}>
            <PixelText variant="pixel">👤</PixelText>
            <View>
              <PixelText variant="body" color={colors.textPrimary}>{listing.userName}</PixelText>
              <PixelText variant="caption" color={colors.warning}>
                {'⭐'.repeat(Math.floor(listing.rating))} {listing.rating}
              </PixelText>
            </View>
          </View>
          <PixelBadge
            label={listing.type === 'offer' ? '可寄养' : '需寄养'}
            variant={listing.type === 'offer' ? 'success' : 'info'}
          />
        </View>

        <View style={styles.listingInfo}>
          <PixelText variant="body" color={colors.textSecondary}>
            {listing.type === 'offer' ? '可照顾' : '寻找'} {listing.petInfo.species === 'dog' ? '🐕' : '🐈'} {listing.petInfo.breed}
            {listing.petInfo.size === 'large' ? '·大型' : listing.petInfo.size === 'small' ? '·小型' : ''}
          </PixelText>
          <PixelText variant="caption" color={colors.textMuted}>
            📍 {listing.location}
          </PixelText>
          <PixelText variant="caption" color={colors.textMuted}>
            📅 {listing.dateRange.start} ~ {listing.dateRange.end}
          </PixelText>
        </View>

        <View style={styles.listingActions}>
          <PixelButton variant="outline" size="sm" title="查看详情" onPress={() => {}} />
          <PixelButton variant="primary" size="sm" title="联系 TA" onPress={() => {}} />
        </View>
      </PixelCard>
    ))}

    <View style={{ paddingBottom: spacing.xxl }} />
  </ScrollView>
);

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.cream },
  scrollContent: { padding: spacing.md, gap: spacing.md },
  header: { alignItems: 'center', paddingVertical: spacing.lg, gap: spacing.xs },
  quickActions: { flexDirection: 'row', gap: spacing.sm },
  quickActionCard: {
    flex: 1,
    padding: spacing.md,
    borderWidth: 2,
    borderColor: colors.border,
    borderRadius: 8,
    backgroundColor: colors.surface,
    alignItems: 'center',
    gap: 4,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  filterTabs: { flexDirection: 'row', gap: 4 },
  filterTab: {
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
    borderRadius: 4,
    backgroundColor: colors.surfaceDark,
  },
  filterTabActive: { backgroundColor: colors.wood },
  listingCard: { padding: spacing.md, gap: spacing.sm },
  listingHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  listingUser: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  listingInfo: { gap: 4 },
  listingActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: spacing.sm,
    marginTop: spacing.xs,
  },
});
