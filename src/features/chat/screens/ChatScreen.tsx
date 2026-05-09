/**
 * ChatScreen - 1-on-1 chat with a friend
 */

import React, { useState, useCallback, useRef, useEffect } from 'react';
import {
  View,
  StyleSheet,
  TextInput,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  TouchableOpacity,
} from 'react-native';
import { PixelText, PixelButton, PixelBadge, PixelIcon } from '@shared/components';
import { colors, spacing, radii } from '@shared/constants/theme';
import { useFriends } from '@features/park/hooks/useFriends';
import type { ChatMessage as ChatMessageType } from '@shared/types';

const QUICK_REPLIES = [
  '好可爱！',
  '一起玩吧',
  '看看照片',
  '来我家玩',
  '太厉害了！',
  '回头聊～',
];

// Mock history per friend
const MOCK_HISTORY: Record<string, ChatMessageType[]> = {
  user_catlover: [
    { id: '1', senderId: 'user_catlover', receiverId: 'me', content: '嗨！你家狗狗好可爱～', type: 'text', createdAt: '10:30' },
    { id: '2', senderId: 'me', receiverId: 'user_catlover', content: '谢谢！你家猫咪也是！', type: 'text', createdAt: '10:31' },
  ],
  user_dogwalker: [
    { id: '3', senderId: 'me', receiverId: 'user_dogwalker', content: '嘿，你也来公园啦', type: 'text', createdAt: '15:00' },
    { id: '4', senderId: 'user_dogwalker', receiverId: 'me', content: '是啊！带旺财出来溜溜', type: 'text', createdAt: '15:01' },
  ],
};

interface ChatScreenProps {
  route: { params: { friendId: string; nickname: string } };
  navigation: any;
}

export const ChatScreen: React.FC<ChatScreenProps> = ({ route, navigation }) => {
  const { friendId, nickname } = route.params;
  const { friends } = useFriends();

  const friend = friends.find(f => f.userId === friendId);
  const [messages, setMessages] = useState<ChatMessageType[]>([]);
  const [input, setInput] = useState('');
  const flatListRef = useRef<FlatList>(null);

  useEffect(() => {
    const history = MOCK_HISTORY[friendId] || [
      { id: 'default_1', senderId: friendId, receiverId: 'me', content: '你好！很高兴认识你～', type: 'text', createdAt: '14:00' },
      { id: 'default_2', senderId: 'me', receiverId: friendId, content: '你好！一起遛宠物呀', type: 'text', createdAt: '14:01' },
    ];
    setMessages(history);
  }, [friendId]);

  const sendMessage = useCallback(() => {
    const trimmed = input.trim();
    if (!trimmed) return;
    const newMsg: ChatMessageType = {
      id: `msg_${Date.now()}`,
      senderId: 'me',
      receiverId: friendId,
      content: trimmed,
      type: 'text',
      createdAt: new Date().toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' }),
    };
    setMessages(prev => [...prev, newMsg]);
    setInput('');
    setTimeout(() => flatListRef.current?.scrollToEnd({ animated: true }), 100);
  }, [input, friendId]);

  const quickReply = useCallback((text: string) => {
    const newMsg: ChatMessageType = {
      id: `msg_${Date.now()}`,
      senderId: 'me',
      receiverId: friendId,
      content: text,
      type: 'text',
      createdAt: new Date().toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' }),
    };
    setMessages(prev => [...prev, newMsg]);
    setTimeout(() => flatListRef.current?.scrollToEnd({ animated: true }), 100);
  }, [friendId]);

  const renderMessage = ({ item }: { item: ChatMessageType }) => {
    const isMe = item.senderId === 'me';
    return (
      <View style={[styles.msgRow, isMe ? styles.msgMe : styles.msgThem]}>
        <View style={[styles.bubble, isMe ? styles.bubbleMe : styles.bubbleThem]}>
          <PixelText variant="body" color={isMe ? colors.textInverse : colors.textPrimary}>
            {item.content}
          </PixelText>
        </View>
        <PixelText variant="caption" color={colors.textMuted}>
          {item.createdAt}
        </PixelText>
      </View>
    );
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
    >
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 2 }}>
            <PixelIcon name="arrow-left" size={14} />
            <PixelText variant="body" color={colors.woodDark}>返回</PixelText>
          </View>
        </TouchableOpacity>
        <View style={styles.headerCenter}>
          <PixelText variant="md" color={colors.brownDark}>{nickname}</PixelText>
          {friend && (
            <PixelText variant="caption" color={friend.isOnline ? colors.grass : colors.textMuted}>
              {friend.isOnline ? '在线' : '离线'}
            </PixelText>
          )}
        </View>
        <TouchableOpacity
          onPress={() => navigation.navigate('ParkTab', { screen: 'FriendHome', params: { friendId } })}
        >
          <PixelIcon name="home" size={20} />
        </TouchableOpacity>
      </View>

      {/* Messages */}
      <FlatList
        ref={flatListRef}
        data={messages}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.messagesList}
        onContentSizeChange={() => flatListRef.current?.scrollToEnd({ animated: false })}
        renderItem={renderMessage}
        ListHeaderComponent={
          <View style={styles.chatStart}>
            <PixelBadge variant="neutral" label={`与 ${nickname} 的对话`} />
          </View>
        }
      />

      {/* Quick replies */}
      <View style={styles.quickReplies}>
        <FlatList
          horizontal
          showsHorizontalScrollIndicator={false}
          data={QUICK_REPLIES}
          keyExtractor={(_, i) => `qr_${i}`}
          contentContainerStyle={styles.quickReplyList}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={styles.quickReplyChip}
              onPress={() => quickReply(item)}
              activeOpacity={0.7}
            >
              <PixelText variant="caption">{item}</PixelText>
            </TouchableOpacity>
          )}
        />
      </View>

      {/* Input */}
      <View style={styles.inputArea}>
        <View style={styles.inputWrapper}>
          <TextInput
            style={styles.input}
            placeholder="输入消息..."
            placeholderTextColor={colors.textMuted}
            value={input}
            onChangeText={setInput}
            multiline
            maxLength={500}
            returnKeyType="send"
            onSubmitEditing={sendMessage}
            blurOnSubmit={false}
          />
        </View>
        <PixelButton variant="primary" size="sm" title="发送" onPress={sendMessage} disabled={!input.trim()} />
      </View>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.cream },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderBottomWidth: 2,
    borderBottomColor: colors.border,
    backgroundColor: colors.surface,
  },
  backBtn: { padding: spacing.xs },
  headerCenter: { alignItems: 'center' },
  messagesList: { padding: spacing.md, gap: spacing.sm, flexGrow: 1 },
  chatStart: { alignItems: 'center', paddingVertical: spacing.md },
  msgRow: { maxWidth: '78%', gap: 2 },
  msgMe: { alignSelf: 'flex-end', alignItems: 'flex-end' },
  msgThem: { alignSelf: 'flex-start', alignItems: 'flex-start' },
  bubble: {
    padding: spacing.sm,
    borderRadius: radii.md,
    borderWidth: 2,
  },
  bubbleMe: {
    backgroundColor: colors.wood,
    borderColor: colors.woodDark,
    borderBottomRightRadius: radii.pixel,
  },
  bubbleThem: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderBottomLeftRadius: radii.pixel,
  },
  quickReplies: {
    borderTopWidth: 1,
    borderTopColor: colors.borderLight,
    paddingVertical: spacing.xs,
  },
  quickReplyList: {
    paddingHorizontal: spacing.md,
    gap: spacing.xs,
  },
  quickReplyChip: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.md,
  },
  inputArea: {
    flexDirection: 'row',
    padding: spacing.sm,
    gap: spacing.sm,
    borderTopWidth: 2,
    borderTopColor: colors.border,
    backgroundColor: colors.surface,
    alignItems: 'flex-end',
  },
  inputWrapper: {
    flex: 1,
    borderWidth: 2,
    borderColor: colors.border,
    borderRadius: radii.md,
    backgroundColor: colors.white,
    paddingHorizontal: spacing.sm,
    minHeight: 40,
    maxHeight: 80,
    justifyContent: 'center',
  },
  input: {
    fontFamily: 'Zpix',
    fontSize: 14,
    color: colors.textPrimary,
    paddingVertical: 4,
  },
});
