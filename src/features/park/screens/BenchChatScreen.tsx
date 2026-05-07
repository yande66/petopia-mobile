import React, { useState } from 'react';
import { View, StyleSheet, TextInput, FlatList } from 'react-native';
import { PixelText, PixelButton, PixelCard } from '@shared/components';
import { colors, spacing } from '@shared/constants/theme';

interface ChatMessage {
  id: string;
  senderId: string;
  content: string;
  timestamp: string;
}

const MOCK_MESSAGES: ChatMessage[] = [
  { id: '1', senderId: 'them', content: '嗨！你家狗狗好可爱～', timestamp: '14:30' },
  { id: '2', senderId: 'me', content: '谢谢！你家猫咪也是！', timestamp: '14:31' },
  { id: '3', senderId: 'them', content: '要不要让它们一起玩？', timestamp: '14:31' },
];

interface BenchChatScreenProps {
  route: { params: { friendId: string } };
}

export const BenchChatScreen: React.FC<BenchChatScreenProps> = ({ route }) => {
  const { friendId } = route.params;
  const [messages, setMessages] = useState<ChatMessage[]>(MOCK_MESSAGES);
  const [input, setInput] = useState('');

  const sendMessage = () => {
    if (!input.trim()) return;
    const newMsg: ChatMessage = {
      id: `msg_${Date.now()}`,
      senderId: 'me',
      content: input.trim(),
      timestamp: new Date().toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' }),
    };
    setMessages(prev => [...prev, newMsg]);
    setInput('');
  };

  return (
    <View style={styles.container}>
      {/* Bench scene header */}
      <View style={styles.benchHeader}>
        <PixelCard variant="elevated" style={styles.benchScene}>
          <PixelText variant="h2">👩 🪑 👨</PixelText>
          <PixelText variant="body" color={colors.textSecondary}>
            你们正坐在公园长椅上聊天
          </PixelText>
        </PixelCard>
      </View>

      {/* Messages */}
      <FlatList
        data={messages}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.messagesList}
        renderItem={({ item }) => (
          <View style={[styles.messageRow, item.senderId === 'me' ? styles.myMessage : styles.theirMessage]}>
            <View style={[styles.bubble, item.senderId === 'me' ? styles.myBubble : styles.theirBubble]}>
              <PixelText variant="body" color={item.senderId === 'me' ? colors.textInverse : colors.textPrimary}>
                {item.content}
              </PixelText>
            </View>
            <PixelText variant="caption" color={colors.textMuted}>
              {item.timestamp}
            </PixelText>
          </View>
        )}
      />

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
          />
        </View>
        <PixelButton variant="primary" size="sm" title="发送" onPress={sendMessage} />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.cream },
  benchHeader: {
    padding: spacing.md,
    borderBottomWidth: 2,
    borderBottomColor: colors.border,
  },
  benchScene: {
    alignItems: 'center',
    padding: spacing.sm,
  },
  messagesList: {
    flex: 1,
    padding: spacing.md,
    gap: spacing.sm,
  },
  messageRow: {
    maxWidth: '80%',
    gap: 2,
  },
  myMessage: { alignSelf: 'flex-end', alignItems: 'flex-end' },
  theirMessage: { alignSelf: 'flex-start', alignItems: 'flex-start' },
  bubble: {
    padding: spacing.sm,
    borderRadius: 8,
    borderWidth: 2,
  },
  myBubble: {
    backgroundColor: colors.wood,
    borderColor: colors.woodDark,
  },
  theirBubble: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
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
