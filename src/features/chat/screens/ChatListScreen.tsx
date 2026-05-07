import React from 'react';
import { View, StyleSheet, FlatList, TouchableOpacity } from 'react-native';
import { PixelText, PixelCard, PixelBadge } from '@shared/components';
import { colors, spacing } from '@shared/constants/theme';

const MOCK_CHAT_LIST = [
  { id: 'cl1', name: '猫控少女', lastMsg: '谢谢！你家猫咪也是～', time: '14:31', unread: 2, avatar: '🐱' },
  { id: 'cl2', name: '遛狗达人', lastMsg: '明天带旺财去公园吧', time: '昨天', unread: 0, avatar: '🐕' },
  { id: 'cl3', name: '宠物寄养-李姐', lastMsg: '好的，周四可以送过来', time: '周一', unread: 1, avatar: '🏡' },
];

interface ChatListScreenProps {
  navigation: any;
}

export const ChatListScreen: React.FC<ChatListScreenProps> = ({ navigation }) => (
  <View style={styles.container}>
    <FlatList
      data={MOCK_CHAT_LIST}
      keyExtractor={(item) => item.id}
      contentContainerStyle={styles.list}
      renderItem={({ item }) => (
        <TouchableOpacity
          style={styles.chatItem}
          onPress={() => navigation.navigate('Chat', { friendId: item.id, nickname: item.name })}
        >
          <View style={styles.avatarCircle}>
            <PixelText variant="h2">{item.avatar}</PixelText>
          </View>
          <View style={styles.chatInfo}>
            <View style={styles.chatHeader}>
              <PixelText variant="body" color={colors.textPrimary}>{item.name}</PixelText>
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
  chatInfo: { flex: 1, gap: 4 },
  chatHeader: { flexDirection: 'row', justifyContent: 'space-between' },
  chatFooter: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  empty: { alignItems: 'center', paddingVertical: spacing.xxl, gap: spacing.sm },
});
