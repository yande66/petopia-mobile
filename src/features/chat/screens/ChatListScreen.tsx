/**
 * ChatListScreen - Recent chat conversations list
 */

import React, { useEffect, useMemo } from 'react';
import { View, StyleSheet, FlatList, TouchableOpacity } from 'react-native';
import { PixelText, PixelCard, PixelBadge, PixelIcon } from '@shared/components';
import { colors, spacing } from '@shared/constants/theme';
import { useFriends } from '@features/park/hooks/useFriends';

const MOCK_CHAT_LIST = [
  { id: 'user_catlover', name: '猫控少女', lastMsg: '太棒了！小布丁很开心 猫', time: '14:31', unread: 2, avatar: '猫' },
  { id: 'user_dogwalker', name: '遛狗达人', lastMsg: '你家毛孩子今天心情不错？', time: '15:01', unread: 0, avatar: '犬' },
  { id: 'user_boarding1', name: '宠物寄养-李姐', lastMsg: '好的，周四可以送过来', time: '周一', unread: 1, avatar: '院' },
];

interface ChatListScreenProps {
  navigation: any;
}

export const ChatListScreen: React.FC<ChatListScreenProps> = ({ navigation }) => {
  const { friends, initFriends } = useFriends();

  useEffect(() => { initFriends(); }, [initFriends]);

  // Merge mock chat data with real friend data for online status
  const chatList = useMemo(() => {
    return MOCK_CHAT_LIST.map(chat => {
      const friend = friends.find(f => f.userId === chat.id);
      return {
        ...chat,
        isOnline: friend?.isOnline ?? false,
      };
    });
  }, [friends]);

  return (
    <View style={styles.container}>
      <FlatList
        data={chatList}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.chatItem}
            onPress={() => navigation.navigate('Chat', { friendId: item.id, nickname: item.name })}
          >
            <View style={styles.avatarCircle}>
              <PixelIcon name="user" size={24} />
              {item.isOnline && <View style={styles.onlineDot} />}
            </View>
            <View style={styles.chatInfo}>
              <View style={styles.chatHeader}>
                <View style={styles.nameRow}>
                  <PixelText variant="body" color={colors.textPrimary}>{item.name}</PixelText>
                  {item.isOnline && <PixelBadge variant="success" label="在线" size="sm" />}
                </View>
                <PixelText variant="caption" color={colors.textMuted}>{item.time}</PixelText>
              </View>
              <View style={styles.chatFooter}>
                <PixelText variant="caption" color={colors.textSecondary} numberOfLines={1} style={{ flex: 1 }}>
                  {item.lastMsg}
                </PixelText>
                {item.unread > 0 && <PixelBadge label={String(item.unread)} variant="heart" size="sm" />}
              </View>
            </View>
          </TouchableOpacity>
        )}
        ListEmptyComponent={
          <View style={styles.empty}>
            <PixelText variant="h2" color={colors.textMuted}>暂无聊天</PixelText>
            <PixelText variant="body" color={colors.textMuted}>去公园结交新朋友吧</PixelText>
          </View>
        }
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.cream },
  list: { padding: spacing.md },
  chatItem: {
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
  onlineDot: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: colors.grass,
    borderWidth: 2,
    borderColor: colors.white,
  },
  chatInfo: { flex: 1, gap: 4 },
  chatHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  nameRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  chatFooter: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  empty: { alignItems: 'center', paddingVertical: spacing.xxl, gap: spacing.sm },
});
