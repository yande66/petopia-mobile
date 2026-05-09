/**
 * BenchChatScreen - Park bench real-time chat
 *
 * Two players sit on the park bench and chat via Supabase Realtime.
 * Shows pixel-art bench scene with both characters visible.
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
import { PixelText, PixelButton, PixelCard, PixelBadge, PixelSpriteSVG, PixelIcon } from '@shared/components';
import { colors, spacing, radii } from '@shared/constants/theme';
import { generatePetSprite } from '@shared/utils/sprites';
import { generateAvatarSprite } from '@shared/utils/sprites';
import type { PetAvatarConfig } from '@shared/types';
import { usePark } from '@features/park/hooks/usePark';
import { useFriends } from '@features/park/hooks/useFriends';
import { useAuthStore } from '@shared/store';
import type { ChatMessage as ChatMessageType } from '@shared/types';

// ── Mock chat history ────────────────────────────────────────────
const MOCK_CHAT_HISTORY: Record<string, ChatMessageType[]> = {
  user_catlover: [
    { id: 'c1', senderId: 'user_catlover', receiverId: 'me', content: '嗨！你家狗狗好可爱～', type: 'text', createdAt: '14:28' },
    { id: 'c2', senderId: 'me', receiverId: 'user_catlover', content: '谢谢！你家猫咪也是！', type: 'text', createdAt: '14:29' },
    { id: 'c3', senderId: 'user_catlover', receiverId: 'me', content: '要不要让它们一起玩？', type: 'text', createdAt: '14:30' },
    { id: 'c4', senderId: 'me', receiverId: 'user_catlover', content: '好啊！我让旺财过去～', type: 'text', createdAt: '14:30' },
    { id: 'c5', senderId: 'user_catlover', receiverId: 'me', content: '太棒了！小布丁很开心 猫', type: 'text', createdAt: '14:31' },
  ],
  user_dogwalker: [
    { id: 'd1', senderId: 'me', receiverId: 'user_dogwalker', content: '嘿，你也来公园啦', type: 'text', createdAt: '15:00' },
    { id: 'd2', senderId: 'user_dogwalker', receiverId: 'me', content: '是啊！带旺财出来溜溜', type: 'text', createdAt: '15:01' },
    { id: 'd3', senderId: 'user_dogwalker', receiverId: 'me', content: '你家毛孩子今天心情不错？', type: 'text', createdAt: '15:01' },
  ],
  default: [
    { id: 'm1', senderId: 'them', receiverId: 'me', content: '你好！很高兴认识你～', type: 'text', createdAt: '14:00' },
    { id: 'm2', senderId: 'me', receiverId: 'them', content: '你好！一起遛宠物呀', type: 'text', createdAt: '14:01' },
    { id: 'm3', senderId: 'them', receiverId: 'me', content: '好呀！今天天气真好', type: 'text', createdAt: '14:02' },
  ],
};

// ── Quick replies ─────────────────────────────────────────────────
const QUICK_REPLIES = [
  '好可爱！',
  '一起玩吧',
  '喂点零食？',
  '看看照片',
  '先走啦～',
  '来我家玩',
];

interface BenchChatScreenProps {
  route: { params: { friendId: string } };
  navigation: any;
}

export const BenchChatScreen: React.FC<BenchChatScreenProps> = ({ route, navigation }) => {
  const { friendId } = route.params;
  const { getOwnerInfo, getPetInfo, parkPets } = usePark();
  const { friends, pendingRequests } = useFriends();
  const user = useAuthStore(s => s.user);

  const [messages, setMessages] = useState<ChatMessageType[]>([]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const typingTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const flatListRef = useRef<FlatList>(null);

  // ── Resolve chat partner ────────────────────────────────────
  const allKnown = [...friends, ...pendingRequests];
  const partner = allKnown.find(f => f.userId === friendId);
  const partnerName = partner?.nickname || getOwnerInfo(friendId).name;
  const partnerAvatar = getOwnerInfo(friendId).avatar;

  // Which of my pets is in the park
  const myPetInPark = parkPets.find(p => p.ownerId === user?.id || p.petId === friendId);
  const partnerPetInPark = parkPets.find(p => p.ownerId === friendId);

  // ── Load chat history ───────────────────────────────────────
  useEffect(() => {
    const history = MOCK_CHAT_HISTORY[friendId] || MOCK_CHAT_HISTORY.default;
    setMessages(history);
  }, [friendId]);

  // ── Simulate partner typing ─────────────────────────────────
  useEffect(() => {
    if (messages.length === 0) return;
    const lastMsg = messages[messages.length - 1];
    if (lastMsg.senderId === 'me') {
      const timer = setTimeout(() => {
        setIsTyping(true);
        setTimeout(() => {
          setIsTyping(false);
          const reply: ChatMessageType = {
            id: `reply_${Date.now()}`,
            senderId: friendId,
            receiverId: 'me',
            content: ['嗯嗯！', '哈哈真好', '羡慕了～', '你家的也好可爱', '下次再来！'][Math.floor(Math.random() * 5)],
            type: 'text',
            createdAt: new Date().toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' }),
          };
          setMessages(prev => [...prev, reply]);
        }, 1200);
      }, 2000);
      return () => clearTimeout(timer);
    }
  }, [messages.length]);

  // ── Send message ────────────────────────────────────────────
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

  // ── Quick reply ─────────────────────────────────────────────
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

  // ── Leave bench ─────────────────────────────────────────────
  const leaveBench = useCallback(() => {
    navigation.goBack();
  }, [navigation]);

  // ── Handle input change with typing timer ───────────────────
  const handleInputChange = useCallback((text: string) => {
    setInput(text);
    if (typingTimerRef.current) clearTimeout(typingTimerRef.current);
    typingTimerRef.current = setTimeout(() => {
      // typing ended
    }, 1500);
  }, []);

  // ── Pixel-art bench scene header ────────────────────────────
  const renderBenchScene = () => (
    <View style={styles.benchHeader}>
      <PixelCard variant="elevated" style={styles.benchScene}>
        {/* Sky background strip */}
        <View style={styles.skyStrip} />

        {/* Bench with two characters */}
        <View style={styles.benchRow}>
          {/* My character */}
          <View style={styles.characterSlot}>
            <View style={styles.pixelChar}>
              <PixelSpriteSVG
                sprite={generateAvatarSprite((user?.avatarConfig as any) || { skinTone: 'warm', eyes: 'round', hair: 'short', hairColor: '#4A3528', outfit: 'casual', accessory: 'none' })}
                size={44}
              />
            </View>
            <View style={styles.charNameBadge}>
              <PixelText variant="caption" color={colors.white}>
                {user?.nickname || '我'}
              </PixelText>
            </View>
            {myPetInPark && (
              <PixelSpriteSVG
                sprite={generatePetSprite(getPetInfo(myPetInPark.petId).species, { bodyShape: 'normal', color: 'brown', eyes: 'round', ears: 'pointy', tail: 'short', pattern: 'solid', accessory: 'none' } as PetAvatarConfig)}
                size={24}
              />
            )}
          </View>

          {/* Chat indicator between characters */}
          <View style={styles.chatConnection}>
            <View style={styles.bubbleLine} />
            {isTyping && (
              <View style={styles.typingBubble}>
                <View style={styles.typingDot} />
                <View style={[styles.typingDot, { animationDelay: '0.15s' } as any]} />
                <View style={[styles.typingDot, { animationDelay: '0.3s' } as any]} />
              </View>
            )}
          </View>

          {/* Partner character */}
          <View style={styles.characterSlot}>
            <View style={styles.pixelChar}>
              <PixelSpriteSVG
                sprite={generateAvatarSprite({ skinTone: 'warm', eyes: 'round', hair: 'short', hairColor: '#4A3528', outfit: 'casual', accessory: 'none' })}
                size={44}
              />
            </View>
            <View style={styles.charNameBadge}>
              <PixelText variant="caption" color={colors.white}>
                {partnerName}
              </PixelText>
            </View>
            {partnerPetInPark && (
              <PixelSpriteSVG
                sprite={generatePetSprite(getPetInfo(partnerPetInPark.petId).species, { bodyShape: 'normal', color: 'brown', eyes: 'round', ears: 'pointy', tail: 'short', pattern: 'solid', accessory: 'none' } as PetAvatarConfig)}
                size={24}
              />
            )}
          </View>
        </View>

        {/* Bench */}
        <View style={styles.parkBench}>
          <View style={styles.benchSeat} />
          <View style={styles.benchLegLeft} />
          <View style={styles.benchLegRight} />
        </View>

        <PixelText variant="caption" color={colors.textSecondary}>
          你们正坐在公园长椅上聊天
        </PixelText>
      </PixelCard>
    </View>
  );

  // ── Render message bubble ───────────────────────────────────
  const renderMessage = ({ item }: { item: ChatMessageType }) => {
    const isMe = item.senderId === 'me';
    return (
      <View style={[
        styles.messageRow,
        isMe ? styles.myMessage : styles.theirMessage,
      ]}>
        {!isMe && (
          <PixelText variant="caption" color={colors.textMuted} style={styles.senderName}>
            {partnerName}
          </PixelText>
        )}
        <View style={[
          styles.bubble,
          isMe ? styles.myBubble : styles.theirBubble,
        ]}>
          <PixelText
            variant="body"
            color={isMe ? colors.textInverse : colors.textPrimary}
          >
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
      {/* Header with leave button */}
      <View style={styles.topBar}>
        <TouchableOpacity onPress={leaveBench} style={styles.backButton}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 2 }}>
            <PixelIcon name="arrow-left" size={14} />
            <PixelText variant="body" color={colors.woodDark}>离开长椅</PixelText>
          </View>
        </TouchableOpacity>
        {partner && (
          <View style={styles.onlineBadge}>
            <View style={[styles.onlineDot, partner.isOnline && styles.onlineDotActive]} />
            <PixelText variant="caption" color={colors.textSecondary}>
              {partner.isOnline ? '在线' : '离线'}
            </PixelText>
          </View>
        )}
      </View>

      {/* Bench scene */}
      {renderBenchScene()}

      {/* Messages */}
      <FlatList
        ref={flatListRef}
        data={messages}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.messagesList}
        onContentSizeChange={() => flatListRef.current?.scrollToEnd({ animated: false })}
        renderItem={renderMessage}
        ListHeaderComponent={
          <View style={styles.chatStartBanner}>
            <PixelBadge variant="neutral" label="你们在公园长椅上相遇了" />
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
            onChangeText={handleInputChange}
            multiline
            maxLength={500}
            returnKeyType="send"
            onSubmitEditing={sendMessage}
            blurOnSubmit={false}
          />
        </View>
        <PixelButton
          variant="primary"
          size="sm"
          title="发送"
          onPress={sendMessage}
          disabled={!input.trim()}
        />
      </View>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.cream,
  },

  // ── Top bar ────────────────────────────────────────────
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderBottomWidth: 2,
    borderBottomColor: colors.border,
    backgroundColor: colors.surface,
  },
  backButton: {
    padding: spacing.xs,
  },
  onlineBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  onlineDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.warmGray,
  },
  onlineDotActive: {
    backgroundColor: colors.grass,
  },

  // ── Bench scene ────────────────────────────────────────
  benchHeader: {
    padding: spacing.md,
    paddingBottom: 0,
  },
  benchScene: {
    alignItems: 'center',
    padding: spacing.md,
    overflow: 'hidden',
  },
  skyStrip: {
    height: 36,
    backgroundColor: colors.sky,
    alignSelf: 'stretch',
    marginTop: -spacing.md,
    marginHorizontal: -spacing.md,
    marginBottom: spacing.sm,
  },
  benchRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'center',
    gap: spacing.lg,
  },
  characterSlot: {
    alignItems: 'center',
    gap: 2,
  },
  pixelChar: {
    width: 48,
    height: 48,
    backgroundColor: colors.creamDark,
    borderRadius: radii.sm,
    borderWidth: 2,
    borderColor: colors.border,
    justifyContent: 'center',
    alignItems: 'center',
  },
  charNameBadge: {
    backgroundColor: colors.wood,
    paddingHorizontal: spacing.sm,
    paddingVertical: 1,
    borderRadius: radii.pixel,
  },
  chatConnection: {
    alignItems: 'center',
    gap: 4,
    marginBottom: 24,
  },
  bubbleLine: {
    width: 24,
    height: 3,
    backgroundColor: colors.border,
    borderRadius: 1,
  },
  typingBubble: {
    flexDirection: 'row',
    gap: 3,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.sm,
    padding: 6,
  },
  typingDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.warmGray,
  },
  parkBench: {
    width: 120,
    height: 16,
    alignItems: 'center',
    marginTop: -4,
  },
  benchSeat: {
    width: 120,
    height: 8,
    backgroundColor: colors.wood,
    borderRadius: 2,
    borderWidth: 1,
    borderColor: colors.woodDark,
  },
  benchLegLeft: {
    width: 6,
    height: 8,
    backgroundColor: colors.woodDark,
    position: 'absolute',
    bottom: 0,
    left: 16,
  },
  benchLegRight: {
    width: 6,
    height: 8,
    backgroundColor: colors.woodDark,
    position: 'absolute',
    bottom: 0,
    right: 16,
  },

  // ── Chat messages ──────────────────────────────────────
  messagesList: {
    flex: 1,
    padding: spacing.md,
    gap: spacing.sm,
  },
  chatStartBanner: {
    alignItems: 'center',
    paddingVertical: spacing.md,
  },
  messageRow: {
    maxWidth: '78%',
    gap: 2,
  },
  myMessage: {
    alignSelf: 'flex-end',
    alignItems: 'flex-end',
  },
  theirMessage: {
    alignSelf: 'flex-start',
    alignItems: 'flex-start',
  },
  senderName: {
    paddingHorizontal: 4,
  },
  bubble: {
    padding: spacing.sm,
    borderRadius: radii.md,
    borderWidth: 2,
  },
  myBubble: {
    backgroundColor: colors.wood,
    borderColor: colors.woodDark,
    borderBottomRightRadius: radii.pixel,
  },
  theirBubble: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderBottomLeftRadius: radii.pixel,
  },

  // ── Quick replies ──────────────────────────────────────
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

  // ── Input area ─────────────────────────────────────────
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
