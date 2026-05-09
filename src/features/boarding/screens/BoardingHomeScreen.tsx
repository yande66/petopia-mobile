/**
 * BoardingHomeScreen - Pet boarding main screen
 *
 * Shows quick actions (offer/request/certify), filter tabs,
 * and a scrollable list of boarding listings.
 */

import React, { useEffect, useMemo } from 'react';
import { View, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { PixelText, PixelButton, PixelCard, PixelBadge, PixelIcon } from '@shared/components';
import { colors, spacing } from '@shared/constants/theme';
import { useBoarding } from '@features/boarding/hooks/useBoarding';
import type { BoardingListing } from '@shared/types';

interface BoardingHomeScreenProps {
  navigation: any;
}

export const BoardingHomeScreen: React.FC<BoardingHomeScreenProps> = ({ navigation }) => {
  const {
    listings,
    allListings,
    activeFilter,
    initListings,
    setFilter,
    getUserInfo,
  } = useBoarding();

  useEffect(() => { initListings(); }, [initListings]);

  const tabs = useMemo(() => [
    { key: '' as const, label: '全部' },
    { key: 'offer' as const, label: '可寄养' },
    { key: 'request' as const, label: '需寄养' },
  ], []);

  const currentType = activeFilter.type || '';

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.scrollContent}>
      {/* Header */}
      <View style={styles.header}>
        <PixelText variant="h1" color={colors.brownDark}>宠物寄养</PixelText>
        <PixelText variant="body" color={colors.textSecondary}>连接现实与虚拟的养宠桥梁</PixelText>
      </View>

      {/* Quick Actions */}
      <View style={styles.quickActions}>
        <TouchableOpacity
          style={styles.quickActionCard}
          onPress={() => navigation.navigate('PostBoarding', { type: 'offer' })}
        >
          <PixelIcon name="home" size={32} />
          <PixelText variant="body" color={colors.wood}>提供寄养</PixelText>
          <PixelText variant="caption" color={colors.textMuted}>我帮忙照顾宠物</PixelText>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.quickActionCard}
          onPress={() => navigation.navigate('PostBoarding', { type: 'request' })}
        >
          <PixelIcon name="search" size={32} />
          <PixelText variant="body" color={colors.wood}>寻找寄养</PixelText>
          <PixelText variant="caption" color={colors.textMuted}>需要靠谱寄养人</PixelText>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.quickActionCard}
          onPress={() => navigation.navigate('Certify')}
        >
          <PixelIcon name="check" size={32} />
          <PixelText variant="body" color={colors.wood}>实名认证</PixelText>
          <PixelText variant="caption" color={colors.textMuted}>提升信任度</PixelText>
        </TouchableOpacity>
      </View>

      {/* Filter Tabs */}
      <View style={styles.sectionHeader}>
        <PixelText variant="h2" color={colors.brownDark}>最新发布</PixelText>
        <View style={styles.filterTabs}>
          {tabs.map((tab) => (
            <TouchableOpacity
              key={tab.key}
              style={[styles.filterTab, currentType === tab.key && styles.filterTabActive]}
              onPress={() => setFilter({ type: tab.key || 'offer', species: '', size: '', location: '' })}
            >
              <PixelText
                variant="caption"
                color={currentType === tab.key ? colors.textInverse : colors.textSecondary}
              >
                {tab.label}
              </PixelText>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* Listings */}
      {listings.map((listing) => {
        const userInfo = getUserInfo(listing.userId);
        return (
          <PixelCard key={listing.id} variant="elevated" style={styles.listingCard}>
            <View style={styles.listingHeader}>
              <View style={styles.listingUser}>
                <PixelIcon name="user" size={24} />
                <View>
                  <PixelText variant="body" color={colors.textPrimary}>{userInfo.name}</PixelText>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 1 }}>
                    {Array.from({ length: Math.min(Math.floor(userInfo.rating), 5) }, (_, i) => (
                      <PixelIcon key={i} name="star" size={12} />
                    ))}
                    <PixelText variant="caption" color={colors.warning}> {userInfo.rating}</PixelText>
                  </View>
                </View>
              </View>
              <PixelBadge
                label={listing.type === 'offer' ? '可寄养' : '需寄养'}
                variant={listing.type === 'offer' ? 'success' : 'info'}
              />
            </View>

            <View style={styles.listingInfo}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                <PixelIcon name="pet" size={14} />
                <PixelText variant="body" color={colors.textSecondary}>
                  {listing.type === 'offer' ? '可照顾' : '寻找'}{' '}
                  {listing.petInfo.breed}
                  {listing.petInfo.size === 'large' ? ' · 大型' :
                   listing.petInfo.size === 'small' ? ' · 小型' : ' · 中型'}
                </PixelText>
              </View>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                <PixelIcon name="location" size={12} />
                <PixelText variant="caption" color={colors.textMuted}>
                  {listing.location}
                </PixelText>
              </View>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                <PixelIcon name="clock" size={12} />
                <PixelText variant="caption" color={colors.textMuted}>
                  {listing.dateRange.start} ~ {listing.dateRange.end}
                </PixelText>
              </View>
            </View>

            <View style={styles.listingActions}>
              <PixelButton variant="outline" size="sm" title="查看详情" onPress={() => {}} />
              <PixelButton variant="primary" size="sm" title="联系 TA" onPress={() => {}} />
            </View>
          </PixelCard>
        );
      })}

      <View style={{ paddingBottom: spacing.xxl }} />
    </ScrollView>
  );
};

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
