import React from 'react';
import { View, StyleSheet, FlatList, TouchableOpacity } from 'react-native';
import { PixelText, PixelButton, PixelBadge } from '@shared/components';
import { colors, spacing } from '@shared/constants/theme';

const MOCK_FRIENDS = [
  { id: 'f1', name: '猫控少女', status: 'online', pets: 2, avatar: '👩' },
  { id: 'f2', name: '遛狗达人', status: 'online', pets: 1, avatar: '👨' },
  { id: 'f3', name: '仓鼠乐园', status: 'offline', pets: 3, avatar: '👧' },
];

interface FriendsListScreenProps {
  navigation: any;
}

export const FriendsListScreen: React.FC<FriendsListScreenProps> = ({ navigation }) => (
  <View style={styles.container}>
    <FlatList
      data={MOCK_FRIENDS}
      keyExtractor={(item) => item.id}
      contentContainerStyle={styles.list}
      renderItem={({ item }) => (
        <TouchableOpacity
          style={styles.friendItem}
          onPress={() => navigation.navigate('Chat', { friendId: item.id, nickname: item.name })}
        >
          <View style={styles.avatarCircle}>
            <PixelText variant="h2">{item.avatar}</PixelText>
            <View style={[styles.statusDot, { backgroundColor: item.status === 'online' ? colors.grass : colors.warmGray }]} />
          </View>
          <View style={styles.friendInfo}>
            <PixelText variant="body" color={colors.textPrimary}>{item.name}</PixelText>
            <PixelText variant="caption" color={colors.textMuted}>{item.pets}只宠物</PixelText>
          </View>
          <View style={styles.actions}>
            <PixelButton variant="outline" size="sm" title="拜访" onPress={() => {}} />
            <PixelButton variant="ghost" size="sm" title="💬" onPress={() => {}} />
          </View>
        </TouchableOpacity>
      )}
      ListEmptyComponent={
        <View style={styles.empty}>
          <PixelText variant="h2" color={colors.textMuted}>还没有好友</PixelText>
          <PixelText variant="body" color={colors.textMuted}>去公园社交吧</PixelText>
        </View>
      }
    />
  </View>
);

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.cream },
  list: { padding: spacing.md },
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
  actions: { flexDirection: 'row', gap: spacing.xs },
  empty: { alignItems: 'center', paddingVertical: spacing.xxl, gap: spacing.sm },
});
