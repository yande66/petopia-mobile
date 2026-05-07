import React from 'react';
import { View, StyleSheet, ScrollView } from 'react-native';
import { PixelText, PixelButton, PixelCard, PixelBadge } from '@shared/components';
import { colors, spacing } from '@shared/constants/theme';

interface FriendHomeScreenProps {
  route: { params: { friendId: string } };
  navigation: any;
}

export const FriendHomeScreen: React.FC<FriendHomeScreenProps> = ({ route, navigation }) => {
  const { friendId } = route.params;

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.scrollContent}>
      {/* Friend's room */}
      <View style={styles.roomPreview}>
        <View style={styles.wall} />
        <View style={styles.floor}>
          <PixelText variant="h1">🐕</PixelText>
          <PixelText variant="body" color={colors.textSecondary}>好友的家园</PixelText>
        </View>
      </View>

      <PixelText variant="h2" color={colors.brownDark} align="center">
        这是好友的家
      </PixelText>
      <PixelText variant="body" color={colors.textSecondary} align="center">
        你可以在这里看到他们的宠物和装饰
      </PixelText>

      <View style={styles.actions}>
        <PixelButton variant="heart" size="md" title="❤️ 点赞房间" onPress={() => {}} />
        <PixelButton variant="outline" size="md" title="💬 发消息" onPress={() => navigation.navigate('Chat', { friendId, nickname: '好友' })} />
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.cream },
  scrollContent: { padding: spacing.md, gap: spacing.md },
  roomPreview: {
    height: 200,
    borderWidth: 3,
    borderColor: colors.woodDark,
    borderRadius: 4,
    overflow: 'hidden',
  },
  wall: { flex: 1, backgroundColor: '#FFF0E0' },
  floor: {
    flex: 1,
    backgroundColor: '#E8D5B0',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 4,
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: spacing.md,
    paddingVertical: spacing.md,
  },
});
