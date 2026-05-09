/**
 * FriendHomeScreen - Visit a friend's room/home
 *
 * Shows the friend's avatar, room decor, pets, and allows
 * interactions like liking the room and sending messages.
 */

import React, { useState, useCallback, useMemo } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { PixelText, PixelButton, PixelCard, PixelBadge, PixelSpriteSVG, PixelIcon } from '@shared/components';
import { colors, spacing, radii } from '@shared/constants/theme';
import { useFriends } from '@features/park/hooks/useFriends';
import { generatePetSprite, generateFurnitureSprite } from '@shared/utils/sprites';
import type { PetAvatarConfig } from '@shared/types';

// ── Mock friend room decor ────────────────────────────────────────
const MOCK_FRIEND_ROOMS: Record<string, {
  wallpaper: string;
  floor: string;
  items: { id: string; type: string; x: number; y: number }[];
}> = {
  user_catlover: {
    wallpaper: 'wall_floral',
    floor: 'floor_wood',
    items: [
      { id: 'sofa_1', type: 'sofa', x: 2, y: 4 },
      { id: 'plant_1', type: 'plant', x: 12, y: 3 },
      { id: 'bowl_1', type: 'pet_bowl', x: 7, y: 8 },
      { id: 'toy_1', type: 'pet_toy', x: 10, y: 7 },
    ],
  },
  user_dogwalker: {
    wallpaper: 'wall_wood',
    floor: 'floor_tile',
    items: [
      { id: 'bed_1', type: 'bed', x: 3, y: 3 },
      { id: 'table_1', type: 'table', x: 10, y: 5 },
      { id: 'lamp_1', type: 'lamp', x: 14, y: 2 },
    ],
  },
  default: {
    wallpaper: 'wall_default',
    floor: 'floor_default',
    items: [
      { id: 'bowl_default', type: 'pet_bowl', x: 6, y: 8 },
      { id: 'toy_default', type: 'pet_toy', x: 10, y: 6 },
    ],
  },
};

// ── Wall/floor color lookup ───────────────────────────────────────
const WALL_COLORS: Record<string, string> = {
  wall_default: '#FFF0E0',
  wall_floral: '#FFF0F0',
  wall_wood: '#E8D5C0',
  wall_sky: '#D8EFF8',
  wall_stripe: '#F5F0E8',
};
const FLOOR_COLORS: Record<string, string> = {
  floor_default: '#E8D5B0',
  floor_wood: '#C4956A',
  floor_tile: '#D5CCC0',
  floor_grass: '#A8D888',
};

// ── Wallpaper pattern dots ────────────────────────────────────────
const renderWallPattern = (wallpaper: string) => {
  if (wallpaper === 'wall_floral') {
    return (
      <>
        {[6, 11].map(x => [2, 5].map(y => (
          <View key={`f_${x}_${y}`} style={[styles.floralDot, { left: x * 16, top: y * 20 }]}>
            <PixelIcon name="star" size={14} />
          </View>
        )))}
      </>
    );
  }
  if (wallpaper === 'wall_stripe') {
    return (
      <>
        {[0, 4, 8, 12].map(i => (
          <View key={`s_${i}`} style={[styles.stripe, { left: i * 4 * 10, top: 0 }]} />
        ))}
      </>
    );
  }
  return null;
};

interface FriendHomeScreenProps {
  route: { params: { friendId: string } };
  navigation: any;
}

export const FriendHomeScreen: React.FC<FriendHomeScreenProps> = ({ route, navigation }) => {
  const { friendId } = route.params;
  const { friends, pendingRequests, unfriend } = useFriends();

  const [isLiked, setIsLiked] = useState(false);
  const [likeCount, setLikeCount] = useState(12);

  // ── Find friend ────────────────────────────────────────────
  const friend = useMemo(() => {
    const all = [...friends, ...pendingRequests];
    return all.find(f => f.userId === friendId);
  }, [friends, pendingRequests, friendId]);

  const room = MOCK_FRIEND_ROOMS[friendId] || MOCK_FRIEND_ROOMS.default;
  const wallColor = WALL_COLORS[room.wallpaper] || '#FFF0E0';
  const floorColor = FLOOR_COLORS[room.floor] || '#E8D5B0';

  // ── Friend's pets (mock: show 1-3 pets) ───────────────────
  const friendPets = useMemo(() => {
    if (!friend) return [];
    const count = friend.pets || 1;
    const speciesPool = ['dog', 'cat', 'rabbit'];
    const names = ['小布丁', '旺财', '汤圆'];
    return Array.from({ length: Math.min(count, 3) }, (_, i) => ({
      id: `friend_pet_${i}`,
      name: names[i] || '宠物',
      species: speciesPool[i % 3],
      x: 5 + i * 4,
      y: 6 + i,
    }));
  }, [friend]);

  // ── Actions ───────────────────────────────────────────────
  const handleLike = useCallback(() => {
    setIsLiked(prev => !prev);
    setLikeCount(prev => isLiked ? prev - 1 : prev + 1);
  }, [isLiked]);

  const handleChat = useCallback(() => {
    navigation.navigate('Chat', { friendId, nickname: friend?.nickname || '好友' });
  }, [navigation, friendId, friend]);

  const handleUnfriend = useCallback(() => {
    unfriend(friendId);
    navigation.goBack();
  }, [unfriend, friendId, navigation]);

  // ── No friend found ───────────────────────────────────────
  if (!friend) {
    return (
      <View style={[styles.container, styles.centerContent]}>
        <PixelText variant="h2" color={colors.textSecondary}>找不到该好友</PixelText>
        <PixelButton variant="outline" size="md" title="返回" onPress={() => navigation.goBack()} />
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.scrollContent}>
      {/* ── Header with friend info ─────────────────────── */}
      <View style={styles.friendHeader}>
        <View style={styles.avatarContainer}>
          <View style={styles.avatar}>
            <PixelSpriteSVG
              sprite={generatePetSprite(
                friend.nickname.includes('猫') ? 'cat' : friend.nickname.includes('狗') ? 'dog' : 'rabbit',
                { bodyShape: 'normal', color: 'brown', eyes: 'round', ears: 'pointy', tail: 'short', pattern: 'solid', accessory: 'none' } as PetAvatarConfig
              )}
              size={48}
            />
          </View>
          <View style={[styles.onlineIndicator, friend.isOnline && styles.onlineIndicatorActive]} />
        </View>

        <View style={styles.friendInfo}>
          <View style={styles.nameRow}>
            <PixelText variant="h2" color={colors.brownDark}>{friend.nickname}</PixelText>
            <PixelBadge
              variant={friend.isOnline ? 'success' : 'neutral'}
              label={friend.isOnline ? '在线' : '离线'}
            />
          </View>
          <PixelText variant="body" color={colors.textSecondary}>
            拥有 {friend.pets} 只宠物 · 最后活跃 {friend.lastActive.slice(0, 10)}
          </PixelText>
        </View>
      </View>

      {/* ── Room preview ────────────────────────────────── */}
      <PixelCard variant="elevated" style={styles.roomCard}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
          <PixelIcon name="home" size={16} />
          <PixelText variant="body" color={colors.textSecondary} style={styles.roomLabel}>
            {friend.nickname}的房间
          </PixelText>
        </View>

        <View style={styles.roomPreview}>
          {/* Wall */}
          <View style={[styles.wall, { backgroundColor: wallColor }]}>
            {renderWallPattern(room.wallpaper)}

            {/* Window */}
            <View style={styles.window}>
              <View style={styles.windowPane} />
              <View style={styles.windowPane} />
            </View>
          </View>

          {/* Floor with items and pets */}
          <View style={[styles.floor, { backgroundColor: floorColor }]}>
            {/* Furniture items */}
            {room.items.map(item => {
              const furnSprite = generateFurnitureSprite(item.type);
              return (
                <View
                  key={item.id}
                  style={[
                    styles.roomItem,
                    { left: item.x * 10 + 8, top: item.y * 8 - 10 },
                  ]}
                >
                  {furnSprite ? (
                    <PixelSpriteSVG sprite={furnSprite} size={18} />
                  ) : (
                    <PixelIcon name="home" size={16} />
                  )}
                </View>
              );
            })}

            {/* Friend's pets */}
            {friendPets.map(pet => (
              <View
                key={pet.id}
                style={[
                  styles.petInRoom,
                  { left: pet.x * 10 + 8, top: pet.y * 8 - 10 },
                ]}
              >
                <PixelSpriteSVG
                  sprite={generatePetSprite(pet.species, { bodyShape: 'normal', color: 'brown', eyes: 'round', ears: 'pointy', tail: 'short', pattern: 'solid', accessory: 'none' } as PetAvatarConfig)}
                  size={28}
                />
                <View style={styles.petNameTag}>
                  <PixelText variant="caption" color={colors.white}>
                    {pet.name}
                  </PixelText>
                </View>
              </View>
            ))}
          </View>
        </View>
      </PixelCard>

      {/* ── Room stats ──────────────────────────────────── */}
      <View style={styles.roomStats}>
        <PixelCard variant="flat" style={styles.statCard}>
          {friendPets.length > 0 ? (
            <PixelSpriteSVG sprite={generatePetSprite(friendPets[0].species, { bodyShape: 'normal', color: 'brown', eyes: 'round', ears: 'pointy', tail: 'short', pattern: 'solid', accessory: 'none' } as PetAvatarConfig)} size={24} />
          ) : (
            <PixelIcon name="pet" size={24} />
          )}
          <PixelText variant="caption" color={colors.textSecondary}>宠物数</PixelText>
          <PixelText variant="md" color={colors.brownDark}>{friend.pets}</PixelText>
        </PixelCard>

        <PixelCard variant="flat" style={styles.statCard}>
          <PixelIcon name="home" size={24} />
          <PixelText variant="caption" color={colors.textSecondary}>家具</PixelText>
          <PixelText variant="md" color={colors.brownDark}>{room.items.length}</PixelText>
        </PixelCard>

        <PixelCard variant="flat" style={styles.statCard}>
          <PixelIcon name="heart" size={24} />
          <PixelText variant="caption" color={colors.textSecondary}>点赞</PixelText>
          <PixelText variant="md" color={colors.brownDark}>{likeCount}</PixelText>
        </PixelCard>
      </View>

      {/* ── Pets detail ─────────────────────────────────── */}
      <PixelText variant="md" color={colors.brownDark} style={styles.sectionTitle}>
        宠物列表
      </PixelText>
      <View style={styles.petsGrid}>
        {friendPets.map(pet => (
          <PixelCard key={pet.id} variant="flat" style={styles.petCard}>
            <View style={styles.petSpriteBox}>
              <PixelSpriteSVG
                sprite={generatePetSprite(pet.species, { bodyShape: 'normal', color: 'brown', eyes: 'round', ears: 'pointy', tail: 'short', pattern: 'solid', accessory: 'none' } as PetAvatarConfig)}
                size={40}
              />
            </View>
            <PixelText variant="body" color={colors.textPrimary} align="center">
              {pet.name}
            </PixelText>
            <PixelText variant="caption" color={colors.textMuted} align="center">
              {pet.species === 'dog' ? '狗狗' :
               pet.species === 'cat' ? '猫咪' :
               pet.species === 'rabbit' ? '兔子' : '宠物'}
            </PixelText>
            <View style={styles.petStats}>
              <View style={styles.statBar}>
                <View style={[styles.statFill, { width: `${40 + Math.random() * 60}%`, backgroundColor: colors.grass }]} />
              </View>
              <PixelText variant="caption" color={colors.textMuted}>心情</PixelText>
            </View>
          </PixelCard>
        ))}
      </View>

      {/* ── Actions ─────────────────────────────────────── */}
      <View style={styles.actions}>
        <TouchableOpacity
          style={[styles.likeButton, isLiked && styles.likeButtonActive]}
          onPress={handleLike}
          activeOpacity={0.8}
        >
          <PixelIcon name={isLiked ? 'heart-filled' : 'heart'} size={24} />
          <PixelText
            variant="body"
            color={isLiked ? colors.heart : colors.textSecondary}
          >
            {isLiked ? '已点赞' : '点赞房间'}
          </PixelText>
        </TouchableOpacity>

        <PixelButton
          variant="primary"
          size="md"
          iconName="chat"
          title="发消息"
          onPress={handleChat}
        />

        <PixelButton
          variant="outline"
          size="md"
          iconName="home"
          title="拜访家园"
          onPress={() => navigation.goBack()}
        />
      </View>

      {/* ── Danger zone ─────────────────────────────────── */}
      <TouchableOpacity style={styles.unfriendButton} onPress={handleUnfriend}>
        <PixelText variant="caption" color={colors.error}>删除好友</PixelText>
      </TouchableOpacity>

      <View style={{ height: spacing.xxl }} />
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.cream,
  },
  scrollContent: {
    padding: spacing.md,
    gap: spacing.md,
  },
  centerContent: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: spacing.lg,
  },

  // ── Header ─────────────────────────────────────────────
  friendHeader: {
    flexDirection: 'row',
    gap: spacing.md,
    alignItems: 'center',
    padding: spacing.md,
    backgroundColor: colors.surface,
    borderRadius: radii.md,
    borderWidth: 2,
    borderColor: colors.border,
  },
  avatarContainer: {
    position: 'relative',
  },
  avatar: {
    width: 64,
    height: 64,
    backgroundColor: colors.creamDark,
    borderRadius: radii.md,
    borderWidth: 2,
    borderColor: colors.border,
    justifyContent: 'center',
    alignItems: 'center',
  },
  onlineIndicator: {
    position: 'absolute',
    bottom: -2,
    right: -2,
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: colors.warmGray,
    borderWidth: 2,
    borderColor: colors.white,
  },
  onlineIndicatorActive: {
    backgroundColor: colors.grass,
  },
  friendInfo: {
    flex: 1,
    gap: 4,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },

  // ── Room preview ───────────────────────────────────────
  roomCard: {
    padding: spacing.md,
  },
  roomLabel: {
    marginBottom: spacing.sm,
  },
  roomPreview: {
    height: 180,
    borderWidth: 3,
    borderColor: colors.woodDark,
    borderRadius: radii.sm,
    overflow: 'hidden',
  },
  wall: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  floralDot: {
    position: 'absolute',
  },
  stripe: {
    position: 'absolute',
    width: 4,
    height: '100%',
    backgroundColor: '#E8D5C066',
    borderRadius: 0,
  },
  window: {
    width: 40,
    height: 32,
    backgroundColor: colors.skyLight,
    borderWidth: 3,
    borderColor: colors.wood,
    borderRadius: radii.pixel,
    flexDirection: 'row',
  },
  windowPane: {
    flex: 1,
    borderRightWidth: 1,
    borderRightColor: colors.wood,
  },
  floor: {
    flex: 1,
    position: 'relative',
    borderTopWidth: 3,
    borderTopColor: colors.woodDark,
  },
  roomItem: {
    position: 'absolute',
  },
  petInRoom: {
    position: 'absolute',
    alignItems: 'center',
  },
  petNameTag: {
    backgroundColor: colors.wood,
    paddingHorizontal: 4,
    paddingVertical: 0,
    borderRadius: 2,
    marginTop: -4,
  },

  // ── Room stats ─────────────────────────────────────────
  roomStats: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  statCard: {
    flex: 1,
    alignItems: 'center',
    padding: spacing.sm,
    gap: 2,
  },

  // ── Pets grid ──────────────────────────────────────────
  sectionTitle: {
    paddingLeft: spacing.xs,
  },
  petsGrid: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  petCard: {
    flex: 1,
    padding: spacing.sm,
    alignItems: 'center',
    gap: 4,
  },
  petSpriteBox: {
    width: 48,
    height: 48,
    backgroundColor: colors.creamDark,
    borderRadius: radii.sm,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
  },
  petStats: {
    width: '100%',
    gap: 2,
    alignItems: 'center',
  },
  statBar: {
    width: '100%',
    height: 6,
    backgroundColor: colors.borderLight,
    borderRadius: 3,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.border,
  },
  statFill: {
    height: '100%',
    borderRadius: 2,
  },

  // ── Actions ────────────────────────────────────────────
  actions: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: spacing.md,
    paddingVertical: spacing.md,
    flexWrap: 'wrap',
  },
  likeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderWidth: 2,
    borderColor: colors.border,
    borderRadius: radii.md,
    backgroundColor: colors.surface,
  },
  likeButtonActive: {
    borderColor: colors.heart,
    backgroundColor: colors.pinkLight,
  },
  unfriendButton: {
    alignSelf: 'center',
    padding: spacing.sm,
  },
});
