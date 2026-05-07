import React, { useCallback, useState, useRef } from 'react';
import {
  View,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
  type LayoutChangeEvent,
  ScrollView,
} from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
} from 'react-native-reanimated';
import { PixelText, PixelButton, PixelCard, PixelBadge, PixelModal } from '@shared/components';
import { colors, spacing, tokens, PIXEL_UNIT, INTERACTION_TYPES, PERSONALITY_TYPES } from '@shared/constants/theme';
import { usePetStore, useRoomStore, useAuthStore } from '@shared/store';
import { usePetAI } from '@features/pet/hooks/usePetAI';
import { clamp } from '@shared/utils/pixel';
import type { Pet, AIState } from '@shared/types';

// ── Constants ────────────────────────────────────────────────
const TILE_SIZE = tokens.tileSize;
const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

// Species emoji mapping
const SPECIES_EMOJI: Record<string, string> = {
  dog: '🐕', cat: '🐈', rabbit: '🐇', hamster: '🐹',
  bird: '🐦', turtle: '🐢', fish: '🐟',
};

const STATE_EMOJI: Partial<Record<AIState, string>> = {
  idle: '💤', walk: '🚶', eat: '🍖', sleep: '💤',
  play: '🎾', happy: '✨', hide: '🫣',
};

// ── Component ────────────────────────────────────────────────
interface RoomScreenProps {
  navigation: any;
}

export const RoomScreen: React.FC<RoomScreenProps> = ({ navigation }) => {
  const { pets, selectedPetId, selectPet, updatePetStats } = usePetStore();
  const { wallpaper, floor, items } = useRoomStore();
  const user = useAuthStore(s => s.user);

  const [roomLayout, setRoomLayout] = useState({ width: SCREEN_WIDTH - 32, height: 400 });
  const [contextMenuVisible, setContextMenuVisible] = useState(false);
  const [contextMenuPet, setContextMenuPet] = useState<Pet | null>(null);
  const [contextMenuPos, setContextMenuPos] = useState({ x: 0, y: 0 });

  // Grid
  const GRID_COLS = Math.floor(roomLayout.width / TILE_SIZE);
  const GRID_ROWS = Math.floor(roomLayout.height / TILE_SIZE);

  const hasPets = pets.length > 0;
  const selectedPet = pets.find(p => p.id === selectedPetId);

  // ── Pet AI (one per pet) ────────────────────────────────────
  const petAIs = pets.map(pet =>
    usePetAI({
      petId: pet.id,
      roomBounds: { width: GRID_COLS, height: GRID_ROWS },
      enabled: true,
    })
  );

  // Combine pet data with AI state
  const petStates = pets.map((pet, i) => ({
    pet,
    ai: petAIs[i] || {
      currentState: 'idle' as AIState,
      animationFrame: 0,
      isFacingRight: true,
      position: pet.position,
      forceState: () => {},
    },
    // display data computed inline (not a hook call inside map)
    display: {
      name: pet.name,
      speciesEmoji: SPECIES_EMOJI[pet.species] || '🐾',
      personalityEmoji: PERSONALITY_TYPES.find(p => p.id === pet.personality.type)?.emoji || '💕',
      personalityLabel: PERSONALITY_TYPES.find(p => p.id === pet.personality.type)?.label || '未知',
      hungerPercent: Math.round(pet.stats.hunger),
      moodPercent: Math.round(pet.stats.mood),
      energyPercent: Math.round(pet.stats.energy),
      hungerColor: pet.stats.hunger < 30 ? '#E07060' : pet.stats.hunger < 60 ? '#F0C040' : '#7EC850',
      moodColor: pet.stats.mood < 30 ? '#E07060' : pet.stats.mood < 60 ? '#F0C040' : '#FF6B8A',
      energyColor: pet.stats.energy < 30 ? '#E07060' : pet.stats.energy < 60 ? '#F0C040' : '#87CEEB',
    },
  }));

  // ── Gesture animation values ────────────────────────────────
  const dragScale = useSharedValue(1);
  const dragTranslateX = useSharedValue(0);
  const dragTranslateY = useSharedValue(0);
  const dragOpacity = useSharedValue(1);

  // ── Callbacks ────────────────────────────────────────────────
  const handleAddPet = useCallback(() => {
    navigation.navigate('PetCreator');
  }, [navigation]);

  const handlePetTap = useCallback(
    (petId: string) => {
      if (selectedPetId === petId) {
        // Double tap → go to detail
        navigation.navigate('PetDetail', { petId });
      } else {
        selectPet(petId);
      }
    },
    [selectedPetId, selectPet, navigation],
  );

  const handlePetLongPress = useCallback(
    (petId: string, pageX: number, pageY: number) => {
      const pet = pets.find(p => p.id === petId);
      if (pet) {
        setContextMenuPet(pet);
        setContextMenuPos({ x: pageX, y: pageY });
        setContextMenuVisible(true);
      }
    },
    [pets],
  );

  const handleInteraction = useCallback(
    (petId: string, type: string) => {
      const interaction = Object.values(INTERACTION_TYPES).find(i => i.id === type);
      if (!interaction) return;
      const pet = pets.find(p => p.id === petId);
      if (!pet) return;

      // Bounce animation
      dragScale.value = withSpring(1.3, { damping: 10 }, () => {
        dragScale.value = withSpring(1);
      });

      updatePetStats(petId, {
        hunger: clamp(pet.stats.hunger + (interaction.hungerGain || 0), 0, 100),
        mood: clamp(pet.stats.mood + (interaction.moodGain || 0), 0, 100),
        energy: clamp(pet.stats.energy + (interaction.energyCost || 0), 0, 100),
      });
    },
    [pets, updatePetStats, dragScale],
  );

  const handleOpenDecor = useCallback(() => {
    navigation.navigate('RoomDecor');
  }, [navigation]);

  // ── Render pet as pixel art block ────────────────────────────
  const renderPet = useCallback(
    (ps: (typeof petStates)[number]) => {
      const { pet, ai, display } = ps;
      const isSelected = selectedPetId === pet.id;
      const pos = ai.position || pet.position;

      const speciesEmoji = SPECIES_EMOJI[pet.species] || '🐾';
      const personalityEmoji = PERSONALITY_TYPES.find(pt => pt.id === pet.personality.type)?.emoji || '💕';
      const stateEmoji = STATE_EMOJI[ai.currentState];

      return (
        <Animated.View
          key={pet.id}
          style={[
            styles.petContainer,
            {
              left: pos.x * TILE_SIZE - 24,
              top: pos.y * TILE_SIZE - 24,
            },
            isSelected && useAnimatedStyle(() => ({
              transform: [{ scale: dragScale.value }],
            })),
          ]}
        >
          <TouchableOpacity
            activeOpacity={0.7}
            onPress={() => handlePetTap(pet.id)}
            onLongPress={(e) => {
              const { pageX, pageY } = e.nativeEvent;
              handlePetLongPress(pet.id, pageX, pageY);
            }}
            style={[styles.petSprite, isSelected && styles.petSpriteSelected]}
          >
            {/* Main pet emoji */}
            <PixelText variant="h1">{speciesEmoji}</PixelText>

            {/* State indicator */}
            {stateEmoji && (
              <View style={styles.stateIndicator}>
                <PixelText variant="caption">{stateEmoji}</PixelText>
              </View>
            )}

            {/* Personality indicator */}
            <View style={styles.personalityDot}>
              <PixelText variant="caption">{personalityEmoji}</PixelText>
            </View>

            {/* Name label */}
            <View style={[styles.nameLabel, isSelected && styles.nameLabelSelected]}>
              <PixelText variant="caption" color={isSelected ? colors.wood : colors.textSecondary}>
                {pet.name}
              </PixelText>
            </View>

            {/* Stat bars (shown when selected) */}
            {isSelected && (
              <View style={styles.statBarsOverlay}>
                <View style={styles.statRow}>
                  <PixelText variant="caption" style={{ fontSize: 8 }} color={colors.textMuted}>
                    饱
                  </PixelText>
                  <View style={styles.statBarBg}>
                    <View
                      style={[
                        styles.statBarFill,
                        {
                          width: `${display.hungerPercent}%`,
                          backgroundColor: display.hungerColor,
                        },
                      ]}
                    />
                  </View>
                </View>
                <View style={styles.statRow}>
                  <PixelText variant="caption" style={{ fontSize: 8 }} color={colors.textMuted}>
                    心
                  </PixelText>
                  <View style={styles.statBarBg}>
                    <View
                      style={[
                        styles.statBarFill,
                        {
                          width: `${display.moodPercent}%`,
                          backgroundColor: display.moodColor,
                        },
                      ]}
                    />
                  </View>
                </View>
                <View style={styles.statRow}>
                  <PixelText variant="caption" style={{ fontSize: 8 }} color={colors.textMuted}>
                    精
                  </PixelText>
                  <View style={styles.statBarBg}>
                    <View
                      style={[
                        styles.statBarFill,
                        {
                          width: `${display.energyPercent}%`,
                          backgroundColor: display.energyColor,
                        },
                      ]}
                    />
                  </View>
                </View>
              </View>
            )}
          </TouchableOpacity>
        </Animated.View>
      );
    },
    [selectedPetId, handlePetTap, handlePetLongPress, dragScale],
  );

  // ── Render ──────────────────────────────────────────────────
  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <PixelText variant="h2" color={colors.brownDark}>
            {user?.nickname || '主人'} 的小屋
          </PixelText>
          <PixelText variant="caption" color={colors.textSecondary}>
            Lv.{user?.level || 1} · 🪙 {user?.coins || 500}
          </PixelText>
        </View>
        <TouchableOpacity onPress={handleOpenDecor} style={styles.decorBtn}>
          <PixelText variant="body" color={colors.wood}>
            🛋️ 装饰
          </PixelText>
        </TouchableOpacity>
      </View>

      {/* Room Canvas */}
      <View
        style={styles.roomCanvas}
        onLayout={(e: LayoutChangeEvent) => {
          const { width: w, height: h } = e.nativeEvent.layout;
          if (w > 0 && h > 0) {
            setRoomLayout({ width: w, height: h });
          }
        }}
      >
        {/* Wallpaper area */}
        <View
          style={[
            styles.wallArea,
            {
              height: roomLayout.height * 0.4,
              backgroundColor:
                wallpaper === 'wall_floral' ? '#FFF0F0' :
                wallpaper === 'wall_wood' ? '#C4956A' :
                wallpaper === 'wall_sky' ? '#87CEEB' :
                wallpaper === 'wall_stripe' ? '#F0F0E8' :
                '#FFF8E7',
            },
          ]}
        >
          {/* Window */}
          <View style={styles.window}>
            <View style={styles.windowGlass}>
              <PixelText variant="body" color={colors.sky}>☀️</PixelText>
            </View>
            <View style={styles.windowSill} />
          </View>
        </View>

        {/* Floor area */}
        <View
          style={[
            styles.floorArea,
            {
              flex: 1,
              backgroundColor:
                floor === 'floor_wood' ? '#C4956A' :
                floor === 'floor_tile' ? '#E8E0D0' :
                floor === 'floor_grass' ? '#7EC850' :
                '#E8D5B0',
            },
          ]}
        >
          {/* Grid lines (subtle) */}
          <View style={styles.gridOverlay} pointerEvents="none">
            {Array.from({ length: GRID_COLS }).map((_, cx) => (
              <View
                key={`gx_${cx}`}
                style={[styles.gridLine, { left: cx * TILE_SIZE, height: '100%' }]}
              />
            ))}
          </View>

          {hasPets ? (
            /* Render pets as animated pixel elements */
            <View style={styles.petsLayer}>
              {petStates.map(ps => renderPet(ps))}
            </View>
          ) : (
            /* Empty room state */
            <View style={styles.emptyRoom}>
              <PixelText variant="h1">🏠</PixelText>
              <PixelText variant="h3" color={colors.textSecondary} align="center">
                空荡的房间在等待它的第一位小伙伴
              </PixelText>
              <PixelText variant="body" color={colors.textMuted} align="center">
                点击下方按钮领养一只宠物吧
              </PixelText>
            </View>
          )}

          {/* Furniture items */}
          {items.map(item => (
            <View
              key={item.id}
              style={[
                styles.furnitureItem,
                {
                  left: item.positionX * TILE_SIZE,
                  top: item.positionY * TILE_SIZE,
                },
              ]}
            >
              <PixelText variant="body">
                {item.itemId === 'sofa' ? '🛋️' :
                 item.itemId === 'bed' ? '🛏️' :
                 item.itemId === 'table' ? '🪑' :
                 item.itemId === 'plant' ? '🪴' :
                 item.itemId === 'lamp' ? '💡' :
                 item.itemId === 'rug' ? '🧶' :
                 item.itemId === 'pet_bowl' ? '🍖' :
                 item.itemId === 'pet_toy' ? '🧸' :
                 item.itemId === 'pet_house' ? '🏠' : '📦'}
              </PixelText>
            </View>
          ))}
        </View>
      </View>

      {/* Selected pet interaction bar */}
      {selectedPet && (
        <View style={styles.interactionBar}>
          <View style={styles.interactionInfo}>
            <PixelText variant="body" color={colors.textPrimary}>
              {SPECIES_EMOJI[selectedPet.species]} {selectedPet.name}
            </PixelText>
            <PixelText variant="caption" color={colors.textMuted}>
              {PERSONALITY_TYPES.find(p => p.id === selectedPet.personality.type)?.label}
              {selectedPet.isRealCertified ? ' · 已认证' : ''}
            </PixelText>
          </View>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.interactionScroll}>
            {Object.values(INTERACTION_TYPES).map(interaction => (
              <TouchableOpacity
                key={interaction.id}
                style={styles.interactionBtn}
                onPress={() => handleInteraction(selectedPet.id, interaction.id)}
              >
                <PixelText variant="h2">{interaction.emoji}</PixelText>
                <PixelText variant="caption" color={colors.textSecondary}>
                  {interaction.label}
                </PixelText>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
      )}

      {/* Bottom actions */}
      <View style={styles.actionArea}>
        {pets.length < 3 ? (
          <PixelButton
            variant="primary"
            size="lg"
            title={hasPets ? `➕ 添加宠物 (${pets.length}/3)` : '🐾 领养第一只宠物'}
            onPress={handleAddPet}
            fullWidth
          />
        ) : (
          <View style={styles.fullBadge}>
            <PixelBadge label="房间已满 (3/3)" variant="warning" />
            <PixelText variant="caption" color={colors.textMuted}>
              长按宠物可释放，为新伙伴腾出空间
            </PixelText>
          </View>
        )}

        {hasPets && (
          <View style={styles.secondaryActions}>
            <PixelButton
              variant="ghost"
              size="md"
              title="🌳 去公园"
              onPress={() => navigation.navigate('ParkTab')}
            />
            {selectedPet && (
              <PixelButton
                variant="ghost"
                size="md"
                title="📋 详情"
                onPress={() => navigation.navigate('PetDetail', { petId: selectedPet.id })}
              />
            )}
          </View>
        )}
      </View>

      {/* Context menu modal */}
      <PixelModal
        visible={contextMenuVisible}
        onClose={() => setContextMenuVisible(false)}
        title={contextMenuPet?.name || '宠物'}
      >
        {contextMenuPet && (
          <View style={styles.contextMenu}>
            {[
              { emoji: '📋', label: '查看详情', action: () => {
                setContextMenuVisible(false);
                navigation.navigate('PetDetail', { petId: contextMenuPet!.id });
              }},
              { emoji: '🖼️', label: '照片集', action: () => {
                setContextMenuVisible(false);
                navigation.navigate('PhotoAlbum', { petId: contextMenuPet!.id });
              }},
              { emoji: '🍖', label: '喂食', action: () => {
                handleInteraction(contextMenuPet!.id, 'feed');
                setContextMenuVisible(false);
              }},
              { emoji: '✋', label: '抚摸', action: () => {
                handleInteraction(contextMenuPet!.id, 'pet_pet');
                setContextMenuVisible(false);
              }},
              { emoji: '🎾', label: '玩耍', action: () => {
                handleInteraction(contextMenuPet!.id, 'play');
                setContextMenuVisible(false);
              }},
              { emoji: '💤', label: '哄睡', action: () => {
                handleInteraction(contextMenuPet!.id, 'sleep');
                setContextMenuVisible(false);
              }},
            ].map((item, i) => (
              <TouchableOpacity
                key={i}
                style={styles.contextMenuItem}
                onPress={item.action}
              >
                <PixelText variant="h2">{item.emoji}</PixelText>
                <PixelText variant="body" color={colors.textPrimary}>
                  {item.label}
                </PixelText>
              </TouchableOpacity>
            ))}
          </View>
        )}
      </PixelModal>
    </View>
  );
};

// ── Styles ────────────────────────────────────────────────────
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.cream,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    paddingTop: 8,
    paddingBottom: 4,
  },
  decorBtn: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderWidth: 2,
    borderColor: colors.border,
    borderRadius: 8,
    backgroundColor: colors.surface,
  },
  roomCanvas: {
    flex: 1,
    marginHorizontal: spacing.md,
    marginVertical: spacing.sm,
    borderWidth: 3,
    borderColor: colors.woodDark,
    borderRadius: 4,
    overflow: 'hidden',
  },
  wallArea: {
    justifyContent: 'flex-end',
    alignItems: 'flex-end',
    padding: 12,
  },
  window: {
    marginRight: 16,
  },
  windowGlass: {
    width: 72,
    height: 56,
    borderWidth: 3,
    borderColor: colors.wood,
    backgroundColor: colors.skyLight + '80',
    justifyContent: 'center',
    alignItems: 'center',
    borderTopLeftRadius: 4,
    borderTopRightRadius: 4,
  },
  windowSill: {
    width: 76,
    height: 6,
    backgroundColor: colors.wood,
    marginLeft: -2,
  },
  floorArea: {
    position: 'relative',
    justifyContent: 'center',
    alignItems: 'center',
  },
  gridOverlay: {
    ...StyleSheet.absoluteFillObject,
    opacity: 0.05,
  },
  gridLine: {
    position: 'absolute',
    width: 1,
    backgroundColor: colors.brown,
  },
  petsLayer: {
    ...StyleSheet.absoluteFillObject,
  },
  petContainer: {
    position: 'absolute',
    width: 56,
    height: 72,
    alignItems: 'center',
  },
  petSprite: {
    alignItems: 'center',
    gap: 1,
    padding: 6,
    borderWidth: 2,
    borderColor: colors.border,
    borderRadius: 8,
    backgroundColor: colors.surface,
    minWidth: 52,
  },
  petSpriteSelected: {
    borderColor: colors.wood,
    backgroundColor: colors.creamDark,
    borderWidth: 3,
    // Pixel art selection shadow
    shadowColor: colors.wood,
    shadowOffset: { width: 3, height: 3 },
    shadowOpacity: 0.4,
    shadowRadius: 0,
    elevation: 4,
  },
  stateIndicator: {
    position: 'absolute',
    top: -8,
    right: -4,
    backgroundColor: colors.surface,
    borderRadius: 8,
    padding: 1,
    borderWidth: 1,
    borderColor: colors.border,
  },
  personalityDot: {
    position: 'absolute',
    top: -4,
    left: -4,
  },
  nameLabel: {
    paddingHorizontal: 4,
    paddingVertical: 1,
    borderRadius: 2,
    backgroundColor: colors.surface + 'CC',
  },
  nameLabelSelected: {
    backgroundColor: colors.creamDark,
  },
  statBarsOverlay: {
    gap: 2,
    paddingTop: 2,
    width: '100%',
  },
  statRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  statBarBg: {
    flex: 1,
    height: 4,
    backgroundColor: colors.borderLight,
    borderWidth: 0.5,
    borderColor: colors.border,
  },
  statBarFill: {
    height: '100%',
  },
  emptyRoom: {
    alignItems: 'center',
    gap: spacing.sm,
    padding: spacing.xl,
  },
  furnitureItem: {
    position: 'absolute',
    padding: 2,
    opacity: 0.8,
  },
  interactionBar: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderTopWidth: 2,
    borderTopColor: colors.border,
    backgroundColor: colors.surface,
    gap: spacing.sm,
  },
  interactionInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  interactionScroll: {
    flexGrow: 0,
  },
  interactionBtn: {
    width: 60,
    height: 60,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: colors.border,
    borderRadius: 8,
    backgroundColor: colors.surfaceAlt,
    marginRight: spacing.sm,
    gap: 2,
  },
  actionArea: {
    padding: spacing.md,
    gap: spacing.sm,
    alignItems: 'center',
  },
  fullBadge: {
    alignItems: 'center',
    gap: spacing.xs,
  },
  secondaryActions: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  contextMenu: {
    gap: spacing.sm,
  },
  contextMenuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.sm,
    borderWidth: 2,
    borderColor: colors.border,
    borderRadius: 8,
    backgroundColor: colors.surfaceAlt,
  },
});
