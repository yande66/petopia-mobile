/**
 * FriendsListScreen - Full friend list with online status and actions
 */

import React, { useEffect } from 'react';
import { View, StyleSheet, FlatList, TouchableOpacity } from 'react-native';
import { PixelText, PixelButton, PixelBadge, PixelIcon } from '@shared/components';
import { colors, spacing } from '@shared/constants/theme';
import { useFriends } from '@features/park/hooks/useFriends';

interface FriendsListScreenProps {
  navigation: any;
}

export const FriendsListScreen: React.FC<FriendsListScreenProps> = ({ navigation }) => {
  const {
    friends,
    pendingRequests,
    initFriends,
    visitFriendHome,
    onlineCount,
    totalCount,
    pendingCount,
  } = useFriends();

  useEffect(() => { initFriends(); }, [initFriends]);

  const sections = [
    ...(pendingRequests.length > 0 ? [{ type: 'header' as const, key: 'pending_header' }] : []),
    ...pendingRequests.map(f => ({ type: 'pending' as const, key: `p_${f.userId}`, ...f })),
    { type: 'header' as const, key: 'friends_header' },
    ...friends.map(f => ({ type: 'friend' as const, key: `f_${f.userId}`, ...f })),
  ];

  return (
    <View style={styles.container}>
      {/* Summary bar */}
      <View style={styles.summaryBar}>
        <View style={styles.summaryItem}>
          <PixelText variant="md" color={colors.wood}>{totalCount}</PixelText>
          <PixelText variant="caption" color={colors.textMuted}>全部好友</PixelText>
        </View>
        <View style={styles.summaryDivider} />
        <View style={styles.summaryItem}>
          <PixelText variant="md" color={colors.grass}>{onlineCount}</PixelText>
          <PixelText variant="caption" color={colors.textMuted}>在线</PixelText>
        </View>
        {pendingCount > 0 && (
          <>
            <View style={styles.summaryDivider} />
            <View style={styles.summaryItem}>
              <PixelText variant="md" color={colors.warning}>{pendingCount}</PixelText>
              <PixelText variant="caption" color={colors.textMuted}>待处理</PixelText>
            </View>
          </>
        )}
      </View>

      <FlatList
        data={sections}
        keyExtractor={(item) => item.key}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => {
          if (item.type === 'header') {
            const isPending = item.key === 'pending_header';
            return (
              <View style={[styles.sectionHeader, { flexDirection: 'row', alignItems: 'center', gap: 4 }]}>
                <PixelIcon name={isPending ? 'bell' : 'users'} size={14} />
                <PixelText variant="label" color={colors.textSecondary}>
                  {isPending ? `好友申请 (${pendingCount})` : `我的好友 (${totalCount})`}
                </PixelText>
              </View>
            );
          }

          if (item.type === 'pending') {
            return (
              <View style={styles.friendItem}>
                <View style={styles.avatarCircle}>
                  <PixelIcon name="user" size={24} />
                </View>
                <View style={styles.friendInfo}>
                  <PixelText variant="body" color={colors.textPrimary}>{item.nickname}</PixelText>
                  <PixelText variant="caption" color={colors.textMuted}>{item.pets}只宠物 · 请求添加好友</PixelText>
                </View>
                <View style={styles.actions}>
                  <PixelButton variant="primary" size="sm" title="接受" onPress={() => {}} />
                  <PixelButton variant="ghost" size="sm" title="拒绝" onPress={() => {}} />
                </View>
              </View>
            );
          }

          // friend
          return (
            <TouchableOpacity
              style={styles.friendItem}
              onPress={() => {
                visitFriendHome(item.userId);
                navigation.navigate('ParkTab', { screen: 'FriendHome', params: { friendId: item.userId } });
              }}
            >
              <View style={styles.avatarCircle}>
                <PixelIcon name="user" size={24} />
                <View style={[styles.statusDot, { backgroundColor: item.isOnline ? colors.grass : colors.warmGray }]} />
              </View>
              <View style={styles.friendInfo}>
                <View style={styles.nameRow}>
                  <PixelText variant="body" color={colors.textPrimary}>{item.nickname}</PixelText>
                  {item.isOnline && <PixelBadge variant="success" label="在线" size="sm" />}
                </View>
                <PixelText variant="caption" color={colors.textMuted}>{item.pets}只宠物</PixelText>
              </View>
              <View style={styles.actions}>
                <PixelButton
                  variant="outline"
                  size="sm"
                  title="拜访"
                  onPress={() => {
                    visitFriendHome(item.userId);
                    navigation.navigate('ParkTab', { screen: 'FriendHome', params: { friendId: item.userId } });
                  }}
                />
                <PixelButton
                  variant="ghost"
                  size="sm"
                  iconName="chat"
                  title="聊"
                  onPress={() => navigation.navigate('Chat', { friendId: item.userId, nickname: item.nickname })}
                />
              </View>
            </TouchableOpacity>
          );
        }}
        ListEmptyComponent={
          <View style={styles.empty}>
            <PixelText variant="h2" color={colors.textMuted}>还没有好友</PixelText>
            <PixelText variant="body" color={colors.textMuted}>去公园社交吧</PixelText>
          </View>
        }
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.cream },
  summaryBar: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.md,
    backgroundColor: colors.surface,
    borderBottomWidth: 2,
    borderBottomColor: colors.border,
    gap: spacing.lg,
  },
  summaryItem: { alignItems: 'center' },
  summaryDivider: {
    width: 1,
    height: 24,
    backgroundColor: colors.border,
  },
  list: { padding: spacing.md },
  sectionHeader: {
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.xs,
  },
  friendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.borderLight,
  },
  avatarCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: colors.creamDark,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: colors.border,
  },
  statusDot: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 12,
    height: 12,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: colors.white,
  },
  friendInfo: { flex: 1, gap: 2 },
  nameRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  actions: { flexDirection: 'row', gap: spacing.xs },
  empty: { alignItems: 'center', paddingVertical: spacing.xxl, gap: spacing.sm },
});
