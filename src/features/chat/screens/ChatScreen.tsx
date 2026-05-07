import React, { useState } from 'react';
import { View, StyleSheet, TextInput, FlatList } from 'react-native';
import { PixelText, PixelButton } from '@shared/components';
import { colors, spacing } from '@shared/constants/theme';
import type { ChatMessage } from '@shared/types';

const MOCK_CHATS: ChatMessage[] = [
  { id: '1', senderId: 'friend', receiverId: 'me', content: '你家的宠物好可爱！', type: 'text', createdAt: '2026-05-07T10:30:00' },
  { id: '2', senderId: 'me', receiverId: 'friend', content: '谢谢！你家的也是～', type: 'text', createdAt: '2026-05-07T10:31:00' },
];

interface ChatScreenProps {
  route: { params: { friendId: string; nickname: string } };
}

export const ChatScreen: React.FC<ChatScreenProps> = ({ route }) => {
  const { nickname } = route.params;
  const [messages, setMessages] = useState<ChatMessage[]>(MOCK_CHATS);
  const [input, setInput] = useState('');

  const sendMessage = () => {
    if (!input.trim()) return;
    const newMsg: ChatMessage = {
      id: `msg_${Date.now()}`,
      senderId: 'me',
      receiverId: 'friend',
      content: input.trim(),
      type: 'text',
      createdAt: new Date().toISOString(),
    };
    setMessages(prev => [...prev, newMsg]);
    setInput('');
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <PixelText variant="h3" color={colors.brownDark}>{nickname}</PixelText>
      </View>

      <FlatList
        data={messages}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.messagesList}
        inverted={false}
        renderItem={({ item }) => {
          const isMe = item.senderId === 'me';
          return (
            <View style={[styles.msgRow, isMe ? styles.msgMe : styles.msgThem]}>
              <View style={[styles.bubble, isMe ? styles.bubbleMe : styles.bubbleThem]}>
                <PixelText variant="body" color={isMe ? colors.textInverse : colors.textPrimary}>
                  {item.content}
                </PixelText>
              </View>
              <PixelText variant="caption" color={colors.textMuted}>
                {new Date(item.createdAt).toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })}
              </PixelText>
            </View>
          );
        }}
      />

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
          />
        </View>
        <PixelButton variant="primary" size="sm" title="发送" onPress={sendMessage} />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.cream },
  header: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderBottomWidth: 2,
    borderBottomColor: colors.border,
    backgroundColor: colors.surface,
  },
  messagesList: { padding: spacing.md, gap: spacing.sm, flexGrow: 1 },
  msgRow: { maxWidth: '80%', gap: 2 },
  msgMe: { alignSelf: 'flex-end', alignItems: 'flex-end' },
  msgThem: { alignSelf: 'flex-start', alignItems: 'flex-start' },
  bubble: { padding: spacing.sm, borderRadius: 8, borderWidth: 2 },
  bubbleMe: { backgroundColor: colors.wood, borderColor: colors.woodDark },
  bubbleThem: { backgroundColor: colors.surface, borderColor: colors.border },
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
    borderRadius: 8,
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
