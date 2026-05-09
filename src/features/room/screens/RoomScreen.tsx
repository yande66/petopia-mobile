import React, { useCallback, useState, useEffect, useRef, useMemo } from 'react';
import {
  View,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
  type LayoutChangeEvent,
  ScrollView,
} from 'react-native';
import Svg, { Line } from 'react-native-svg';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withRepeat,
  withSequence,
  withTiming,
  runOnJS,
} from 'react-native-reanimated';
import { PixelText, PixelButton, PixelCard, PixelBadge, PixelModal, PixelSpriteSVG, PixelIcon, PixelShadow, DepthShadow, ParticleEmitter } from '@shared/components';
import type { PixelIconName } from '@shared/components';
import { colors, spacing, tokens, INTERACTION_TYPES, PERSONALITY_TYPES } from '@shared/constants/theme';
import { usePetStore, useRoomStore, useAuthStore } from '@shared/store';
import { usePetAI } from '@features/pet/hooks/usePetAI';
import { generatePetSprite, generatePetSprite48, generatePetAnimations, generateFurnitureSprite, generateWindow, generatePetHouse, generateWindowBeam, generateCurtains, generatePictureFrame, generateBaseboard, generateRug } from '@shared/utils/sprites';
import type { PixelSprite } from '@shared/utils/pixelRenderer';
import { clamp } from '@shared/utils/pixel';
import type { Pet, AIState, EnvironmentObject } from '@shared/types';

// ── Constants ────────────────────────────────────────────────
const TILE_SIZE = tokens.tileSize;
const { width: SCREEN_WIDTH } = Dimensions.get('window');

const INTERACTION_ICONS: Record<string, PixelIconName> = {
  pet_pet: 'like',
  feed: 'food',
  play: 'play',
  sleep: 'sleep',
  clean: 'wash',
  talk: 'chat',
};

const STATE_ICONS: Record<string, PixelIconName> = {
  idle: 'clock',
  walk: 'arrow-right',
  eat: 'food',
  sleep: 'sleep',
  play: 'play',
  happy: 'heart',
  social: 'chat',
  hide: 'lock',
  interact: 'star',
};

// ── Component ────────────────────────────────────────────────
interface RoomScreenProps {
  navigation: any;
}

export const RoomScreen: React.FC<RoomScreenProps> = ({ navigation }) => {
  const { pets, selectedPetId, selectPet, updatePet, updatePetStats } = usePetStore();
  const { wallpaper, floor, items } = useRoomStore();
  const user = useAuthStore(s => s.user);

  const [roomLayout, setRoomLayout] = useState({ width: SCREEN_WIDTH - 32, height: 400 });
  const [contextMenuVisible, setContextMenuVisible] = useState(false);
  const [contextMenuPet, setContextMenuPet] = useState<Pet | null>(null);
  const [contextMenuPos, setContextMenuPos] = useState({ x: 0, y: 0 });
  const [particlePreset, setParticlePreset] = useState<'heart' | 'crumb' | null>(null);
  const [particlePos, setParticlePos] = useState({ x: 0, y: 0 });
  const [particleActive, setParticleActive] = useState(false);

  // Grid
  const GRID_COLS = Math.floor(roomLayout.width / TILE_SIZE);
  const GRID_ROWS = Math.floor(roomLayout.height / TILE_SIZE);

  const hasPets = pets.length > 0;
  const selectedPet = pets.find(p => p.id === selectedPetId);
  const showcaseMode = pets.length <= 2;
  const petSpriteSize = showcaseMode ? 84 : 56;

  // ── Environment objects derived from room items ───────────────
  const environmentObjects = useMemo<EnvironmentObject[]>(() =>
    items.map(item => ({
      id: item.id,
      type:
        item.itemId === 'pet_bowl' ? 'food_bowl' as const :
        item.itemId === 'bed' ? 'bed' as const :
        item.itemId === 'pet_toy' ? 'toy' as const :
        item.itemId === 'sofa' ? 'sofa' as const :
        'toy' as const,
      position: { x: item.positionX, y: item.positionY },
      interactionRadius: 3,
    })),
  [items]);

  // Memoized decoration sprites
  const windowBeamSprite = useMemo(() => generateWindowBeam(28, 48), []);
  const curtainsSprite = useMemo(() => generateCurtains(), []);
  const pictureFrameSprite = useMemo(() => generatePictureFrame(), []);
  const baseboardSprite = useMemo(() => generateBaseboard(), []);
  const rugSprite = useMemo(() => generateRug(wallpaper === 'wall_floral' ? 'diamond' : 'stripe'), [wallpaper]);

  // ── Pet AI (max 3 slots, hooks must be top-level) ─────────────
  const bounds = { width: GRID_COLS, height: GRID_ROWS };
  const petAI0 = usePetAI({ petId: pets[0]?.id || '', roomBounds: bounds, environmentObjects, enabled: pets.length > 0 });
  const petAI1 = usePetAI({ petId: pets[1]?.id || '', roomBounds: bounds, environmentObjects, enabled: pets.length > 1 });
  const petAI2 = usePetAI({ petId: pets[2]?.id || '', roomBounds: bounds, environmentObjects, enabled: pets.length > 2 });
  const petAIs = [petAI0, petAI1, petAI2];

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
  const dragSquash = useSharedValue(1);
  const dragTranslateX = useSharedValue(0);
  const dragTranslateY = useSharedValue(0);
  const dragOpacity = useSharedValue(1);

  // Animated style for selected pet (tap bounce + squash)
  const selectedAnimStyle = useAnimatedStyle(() => ({
    transform: [
      { scale: dragScale.value },
      { scaleY: dragSquash.value },
    ],
  }));
  const defaultAnimStyle = useAnimatedStyle(() => ({
    transform: [{ scale: 1 }],
  }));

  // ── Idle bob animations (per pet slot, max 3) ────────────────
  const bobY0 = useSharedValue(0);
  const bobY1 = useSharedValue(0);
  const bobY2 = useSharedValue(0);
  const entranceScale0 = useSharedValue(0);
  const entranceScale1 = useSharedValue(0);
  const entranceScale2 = useSharedValue(0);

  const bobStyle0 = useAnimatedStyle(() => ({
    transform: [{ translateY: bobY0.value }, { scale: entranceScale0.value }],
  }));
  const bobStyle1 = useAnimatedStyle(() => ({
    transform: [{ translateY: bobY1.value }, { scale: entranceScale1.value }],
  }));
  const bobStyle2 = useAnimatedStyle(() => ({
    transform: [{ translateY: bobY2.value }, { scale: entranceScale2.value }],
  }));
  const bobStyles = useMemo(() => [bobStyle0, bobStyle1, bobStyle2], [bobStyle0, bobStyle1, bobStyle2]);

  // Per-pet drag shared values (max 3 pets)
  const petDragX = [useSharedValue(0), useSharedValue(0), useSharedValue(0)];
  const petDragY = [useSharedValue(0), useSharedValue(0), useSharedValue(0)];
  const petIsDragging = [useSharedValue(0), useSharedValue(0), useSharedValue(0)];
  const petDragScale = [useSharedValue(1), useSharedValue(1), useSharedValue(1)];
  const petDragSquash = [useSharedValue(1), useSharedValue(1), useSharedValue(1)];

  // Per-pet drag animated styles (pickup squash + drag)
  const petDragStyle0 = useAnimatedStyle(() => ({
    transform: [
      { translateX: petDragX[0].value },
      { translateY: petDragY[0].value },
      { scale: petDragScale[0].value },
      { scaleY: petDragSquash[0].value },
    ],
    zIndex: petIsDragging[0].value ? 100 : 0,
  }));
  const petDragStyle1 = useAnimatedStyle(() => ({
    transform: [
      { translateX: petDragX[1].value },
      { translateY: petDragY[1].value },
      { scale: petDragScale[1].value },
      { scaleY: petDragSquash[1].value },
    ],
    zIndex: petIsDragging[1].value ? 100 : 0,
  }));
  const petDragStyle2 = useAnimatedStyle(() => ({
    transform: [
      { translateX: petDragX[2].value },
      { translateY: petDragY[2].value },
      { scale: petDragScale[2].value },
      { scaleY: petDragSquash[2].value },
    ],
    zIndex: petIsDragging[2].value ? 100 : 0,
  }));
  const petDragStyles = useMemo(() => [petDragStyle0, petDragStyle1, petDragStyle2], [petDragStyle0, petDragStyle1, petDragStyle2]);

  // ── Zoom/Pan gesture values ──────────────────────────────────
  const roomZoom = useSharedValue(1);
  const roomPanX = useSharedValue(0);
  const roomPanY = useSharedValue(0);
  const savedZoom = useSharedValue(1);
  const savedPanX = useSharedValue(0);
  const savedPanY = useSharedValue(0);

  const roomTransformStyle = useAnimatedStyle(() => ({
    transform: [
      { translateX: roomPanX.value },
      { translateY: roomPanY.value },
      { scale: roomZoom.value },
    ],
  }));

  // Pinch to zoom
  const pinchGesture = Gesture.Pinch()
    .onUpdate((e) => {
      roomZoom.value = Math.min(2, Math.max(0.5, savedZoom.value * e.scale));
    })
    .onEnd(() => {
      savedZoom.value = roomZoom.value;
    });

  // Two-finger pan
  const panGesture = Gesture.Pan()
    .minPointers(2)
    .onUpdate((e) => {
      roomPanX.value = savedPanX.value + e.translationX;
      roomPanY.value = savedPanY.value + e.translationY;
    })
    .onEnd(() => {
      savedPanX.value = roomPanX.value;
      savedPanY.value = roomPanY.value;
    });

  // Tap on empty space to deselect pet
  const roomTap = Gesture.Tap()
    .onEnd(() => {
      runOnJS(selectPet)(null);
    });

  const roomGesture = Gesture.Simultaneous(pinchGesture, panGesture, roomTap);

  // Start bob + entrance animations for active pets
  useEffect(() => {
    const bobs = [bobY0, bobY1, bobY2];
    const entrances = [entranceScale0, entranceScale1, entranceScale2];
    pets.forEach((_, i) => {
      if (i < 3 && entrances[i].value === 0) {
        // Entrance spring
        entrances[i].value = withSpring(1, { damping: 12, stiffness: 150 });
        // Idle bob loop
        bobs[i].value = withRepeat(
          withSequence(
            withTiming(-2, { duration: 1800 }),
            withTiming(2, { duration: 1800 }),
          ),
          -1,
          true,
        );
      }
    });
  }, [pets.length]);

  // ── Animation frames (per pet, pre-generated when config changes) ─
  const animFrameIdx = useRef<number[]>([0, 0, 0]);
  const [animTick, setAnimTick] = useState(0);

  // Pre-generate animation sets for each pet (memoized)
  // Showcase mode (1-2 pets): 48×48 sprites at 84dp for high detail
  // Compact mode (3 pets): 32×32 sprites at 56dp to fit
  const petAnimSets = useMemo(() =>
    pets.map(pet => {
      const base = showcaseMode
        ? generatePetSprite48(pet.species, pet.avatarConfig)
        : generatePetSprite(pet.species, pet.avatarConfig);
      return generatePetAnimations(base, pet.species);
    }),
  [pets, showcaseMode]);

  // Cycle animation frames based on AI state timing
  useEffect(() => {
    const interval = setInterval(() => {
      setAnimTick(t => t + 1);
      for (let i = 0; i < 3; i++) {
        const ai = petAIs[i];
        const anims = petAnimSets[i];
        if (!ai || !anims) continue;
        const state = ai.currentState as keyof typeof anims;
        const frames = anims[state] || anims.idle;
        if (frames.length > 0) {
          animFrameIdx.current[i] = (animFrameIdx.current[i] + 1) % frames.length;
        }
      }
    }, 150); // ~6.7fps — smooth enough for pixel animation
    return () => clearInterval(interval);
  }, [petAIs, petAIs.map(a => a?.currentState).join(',')]);

  const getAnimSprite = useCallback((idx: number, aiState: AIState): PixelSprite | null => {
    const anims = petAnimSets[idx];
    if (!anims) return null;
    const state = aiState as keyof typeof anims;
    const frames = anims[state] || anims.idle;
    if (frames.length === 0) return null;
    return frames[animFrameIdx.current[idx] % frames.length];
  }, [petAnimSets]);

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

      // Bounce + squash animation on interaction
      dragScale.value = withSpring(1.35, { damping: 8, stiffness: 250 });
      dragSquash.value = withSequence(
        withSpring(0.8, { damping: 6 }),
        withSpring(1.05, { damping: 8 }),
        withSpring(1, { damping: 12 }),
      );

      updatePetStats(petId, {
        hunger: clamp(pet.stats.hunger + (interaction.hungerGain || 0), 0, 100),
        mood: clamp(pet.stats.mood + (interaction.moodGain || 0), 0, 100),
        energy: clamp(pet.stats.energy + (interaction.energyCost || 0), 0, 100),
      });

      // Trigger particle effects
      const screenCX = roomLayout.width / 2;
      const petScreenX = pet.position.x * TILE_SIZE + screenCX - TILE_SIZE;
      const petScreenY = pet.position.y * TILE_SIZE + roomLayout.height * 0.25;
      if (type === 'feed') {
        setParticlePreset('crumb');
        setParticlePos({ x: petScreenX, y: petScreenY });
        setParticleActive(true);
      } else if (type === 'pet_pet' || type === 'play') {
        setParticlePreset('heart');
        setParticlePos({ x: petScreenX, y: petScreenY });
        setParticleActive(true);
      }
    },
    [pets, updatePetStats, dragScale, roomLayout],
  );

  const handlePetDragEnd = useCallback(
    (petId: string, gridX: number, gridY: number) => {
      const clampedX = Math.max(0, Math.min(GRID_COLS - 1, gridX));
      const clampedY = Math.max(0, Math.min(GRID_ROWS - 1, gridY));
      updatePet(petId, { position: { x: clampedX, y: clampedY } });
    },
    [GRID_COLS, GRID_ROWS, updatePet],
  );

  const handleOpenDecor = useCallback(() => {
    navigation.navigate('RoomDecor');
  }, [navigation]);

  // ── Render pet as pixel art block with gestures ──────────────
  const renderPet = useCallback(
    (ps: (typeof petStates)[number], index: number) => {
      const { pet, ai, display } = ps;
      const isSelected = selectedPetId === pet.id;
      const pos = ai.position || pet.position;

      const spriteHalf = petSpriteSize / 2;
      const baseX = pos.x * TILE_SIZE - (spriteHalf - TILE_SIZE / 2);
      const baseY = pos.y * TILE_SIZE - (spriteHalf - TILE_SIZE / 2);

      // Per-pet gesture composition: long-press, drag, tap
      const petLongPress = Gesture.LongPress()
        .minDuration(500)
        .onEnd((e) => {
          runOnJS(handlePetLongPress)(pet.id, e.absoluteX, e.absoluteY);
        });

      const petPan = Gesture.Pan()
        .minDistance(8)
        .onStart(() => {
          petIsDragging[index].value = 1;
          petDragScale[index].value = withSpring(1.2, { damping: 12, stiffness: 200 });
          // Squash effect on pickup
          petDragSquash[index].value = withSpring(0.85, { damping: 8 });
        })
        .onUpdate((e) => {
          petDragX[index].value = e.translationX;
          petDragY[index].value = e.translationY;
        })
        .onEnd((e) => {
          petIsDragging[index].value = 0;
          petDragSquash[index].value = withSpring(1, { damping: 8 });
          // Drop: overshoot scale then settle
          petDragScale[index].value = withSpring(1.1, { damping: 6, stiffness: 300 }, (finished) => {
            if (finished) petDragScale[index].value = withSpring(1, { damping: 12 });
          });
          const newGridX = Math.round(pos.x + e.translationX / TILE_SIZE);
          const newGridY = Math.round(pos.y + e.translationY / TILE_SIZE);
          runOnJS(handlePetDragEnd)(pet.id, newGridX, newGridY);
          petDragX[index].value = withSpring(0, { damping: 15 });
          petDragY[index].value = withSpring(0, { damping: 15 });
        });

      const petTap = Gesture.Tap()
        .onEnd(() => {
          runOnJS(handlePetTap)(pet.id);
        });

      const petGesture = Gesture.Race(petLongPress, petPan, petTap);

      return (
        <Animated.View
          key={pet.id}
          style={[
            styles.petContainer,
            { left: baseX, top: baseY, width: petSpriteSize, height: petSpriteSize + 16 },
            isSelected ? selectedAnimStyle : defaultAnimStyle,
            bobStyles[index] || {},
            petDragStyles[index] || {},
          ]}
        >
          <GestureDetector gesture={petGesture}>
            <View style={[styles.petSprite, isSelected && styles.petSpriteSelected]}>
              {/* Real pixel art pet sprite with animation */}
              <PixelSpriteSVG
                sprite={getAnimSprite(index, ai.currentState) || (
                  showcaseMode
                    ? generatePetSprite48(pet.species, pet.avatarConfig)
                    : generatePetSprite(pet.species, pet.avatarConfig)
                )}
                size={petSpriteSize}
                flipX={!ai.isFacingRight}
              />
              <DepthShadow
                entityWidth={petSpriteSize}
                depthFactor={Math.max(0, Math.min(1, (pos.y - 4) / 10))}
              />

              {/* State indicator */}
              <View style={styles.stateIndicator}>
                <PixelIcon name={STATE_ICONS[ai.currentState] || 'star'} size={14} />
              </View>

              {/* Personality indicator */}
              <View style={styles.personalityDot}>
                <PixelIcon name="user" size={12} />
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
                    <PixelIcon name="food" size={10} />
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
                    <PixelIcon name="heart" size={10} />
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
                    <PixelIcon name="star" size={10} />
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
            </View>
          </GestureDetector>
        </Animated.View>
      );
    },
    [selectedPetId, handlePetTap, handlePetLongPress, handlePetDragEnd, getAnimSprite, bobStyles, petDragStyles, selectedAnimStyle, defaultAnimStyle],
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
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
            <PixelText variant="caption" color={colors.textSecondary}>
              Lv.{user?.level || 1} ·
            </PixelText>
            <PixelIcon name="coin" size={12} />
            <PixelText variant="caption" color={colors.textSecondary}>
              {user?.coins || 500}
            </PixelText>
          </View>
        </View>
        <TouchableOpacity onPress={handleOpenDecor} style={styles.decorBtn}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
            <PixelIcon name="settings" size={16} />
            <PixelText variant="body" color={colors.wood}>装饰</PixelText>
          </View>
        </TouchableOpacity>
      </View>

      {/* Room Canvas */}
      <GestureDetector gesture={roomGesture}>
        <Animated.View
          style={[styles.roomCanvas, roomTransformStyle]}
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
          {/* Picture frame — wall decoration */}
          <View style={styles.pictureFrame}>
            <PixelSpriteSVG sprite={pictureFrameSprite} size={64} />
          </View>

          {/* Corner wall shadows */}
          <View style={styles.cornerShadowLeft} pointerEvents="none" />
          <View style={styles.cornerShadowRight} pointerEvents="none" />

          {/* Window with curtains */}
          <View style={styles.windowRow}>
            <PixelSpriteSVG sprite={curtainsSprite} size={56} />
            <View style={styles.window}>
              <PixelSpriteSVG sprite={generateWindow()} size={88} />
            </View>
            <PixelSpriteSVG sprite={curtainsSprite} size={56} flipX />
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
          {/* Baseboard */}
          <View style={styles.baseboard} pointerEvents="none">
            <PixelSpriteSVG sprite={baseboardSprite} size={128} />
          </View>

          {/* Perspective floor grid */}
          <Svg
            width={roomLayout.width}
            height={roomLayout.height * 0.6}
            style={styles.floorGridSvg}
            pointerEvents="none"
          >
            <Line x1={0} y1={0} x2={roomLayout.width} y2={0} stroke="rgba(0,0,0,0.08)" strokeWidth={1} />
            {Array.from({ length: 12 }, (_, i) => {
              const x = (roomLayout.width / 12) * (i + 0.5);
              const floorH = roomLayout.height * 0.6;
              return (
                <Line key={`fg-${i}`} x1={roomLayout.width / 2} y1={0} x2={x} y2={floorH} stroke="rgba(0,0,0,0.04)" strokeWidth={0.5} />
              );
            })}
            {Array.from({ length: 5 }, (_, i) => {
              const y = ((i + 1) / 6) * roomLayout.height * 0.6;
              return <Line key={`fh-${i}`} x1={0} y1={y} x2={roomLayout.width} y2={y} stroke="rgba(0,0,0,0.05)" strokeWidth={0.5} />;
            })}
          </Svg>

          {/* Rug */}
          <View style={styles.rug} pointerEvents="none">
            <PixelSpriteSVG sprite={rugSprite} size={96} />
          </View>

          {/* Window light beam */}
          <View style={styles.lightBeam} pointerEvents="none">
            <PixelSpriteSVG sprite={windowBeamSprite} size={96} />
          </View>

          {/* Grid lines */}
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
              {petStates.map((ps, i) => renderPet(ps, i))}
            </View>
          ) : (
            /* Empty room state */
            <View style={styles.emptyRoom}>
              <PixelSpriteSVG sprite={generatePetHouse()} size={80} />
              <PixelText variant="h3" color={colors.textSecondary} align="center">
                空荡的房间在等待它的第一位小伙伴
              </PixelText>
              <PixelText variant="body" color={colors.textMuted} align="center">
                点击下方按钮领养一只宠物吧
              </PixelText>
            </View>
          )}

          {/* Furniture items */}
          {items.map(item => {
            const furnSprite = generateFurnitureSprite(item.itemId);
            return (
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
                {furnSprite ? (
                  <PixelSpriteSVG sprite={furnSprite} size={32} />
                ) : (
                  <PixelText variant="caption" color={colors.textMuted}>{item.itemId}</PixelText>
                )}
              </View>
            );
          })}
        </View>
      </Animated.View>
      </GestureDetector>

      {/* Vignette: darken screen corners */}
      <View style={styles.vignetteContainer} pointerEvents="none">
        <View style={styles.vignetteCornerTL} />
        <View style={styles.vignetteCornerTR} />
        <View style={styles.vignetteCornerBL} />
        <View style={styles.vignetteCornerBR} />
      </View>

      {/* Particle effects layer */}
      <ParticleEmitter
        preset={particlePreset || 'heart'}
        active={particleActive}
        position={particlePos}
        count={particlePreset === 'crumb' ? 10 : 8}
        onComplete={() => setParticleActive(false)}
      />

      {/* Selected pet interaction toolbar (spec: 72px, #3a2a1a bg, #5a4a30 top edge) */}
      {selectedPet && (
        <View style={styles.toolbar}>
          <View style={styles.toolbarInfo}>
            <PixelSpriteSVG sprite={generatePetSprite(selectedPet.species, selectedPet.avatarConfig)} size={20} />
            <View style={styles.toolbarTextGroup}>
              <PixelText variant="body" color="#FFF8E7">{selectedPet.name}</PixelText>
              <PixelText variant="caption" color="#A09070">
                {PERSONALITY_TYPES.find(p => p.id === selectedPet.personality.type)?.label}
                {selectedPet.isRealCertified ? ' · 已认证' : ''}
              </PixelText>
            </View>
          </View>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.toolbarScroll}>
            {Object.values(INTERACTION_TYPES).map(interaction => (
              <TouchableOpacity
                key={interaction.id}
                style={styles.toolbarSlot}
                onPress={() => handleInteraction(selectedPet.id, interaction.id)}
                activeOpacity={0.7}
              >
                <PixelIcon name={INTERACTION_ICONS[interaction.id] || 'heart'} size={22} color="#FFF8E7" />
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
            iconName="plus"
            title={hasPets ? `添加宠物 (${pets.length}/3)` : '领养第一只宠物'}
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
              title="去公园"
              onPress={() => navigation.navigate('ParkTab')}
            />
            {selectedPet && (
              <PixelButton
                variant="ghost"
                size="md"
                title="详情"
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
            {([
              { icon: 'profile' as PixelIconName, label: '查看详情', action: () => {
                setContextMenuVisible(false);
                navigation.navigate('PetDetail', { petId: contextMenuPet!.id });
              }},
              { icon: 'star' as PixelIconName, label: '照片集', action: () => {
                setContextMenuVisible(false);
                navigation.navigate('PhotoAlbum', { petId: contextMenuPet!.id });
              }},
              { icon: 'food' as PixelIconName, label: '喂食', action: () => {
                handleInteraction(contextMenuPet!.id, 'feed');
                setContextMenuVisible(false);
              }},
              { icon: 'like' as PixelIconName, label: '抚摸', action: () => {
                handleInteraction(contextMenuPet!.id, 'pet_pet');
                setContextMenuVisible(false);
              }},
              { icon: 'play' as PixelIconName, label: '玩耍', action: () => {
                handleInteraction(contextMenuPet!.id, 'play');
                setContextMenuVisible(false);
              }},
              { icon: 'sleep' as PixelIconName, label: '哄睡', action: () => {
                handleInteraction(contextMenuPet!.id, 'sleep');
                setContextMenuVisible(false);
              }},
            ] as const).map((item, i) => (
              <TouchableOpacity
                key={i}
                style={styles.contextMenuItem}
                onPress={item.action}
              >
                <PixelIcon name={item.icon} size={32} />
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
  cornerShadowLeft: {
    position: 'absolute',
    left: 0, top: 0, bottom: 0,
    width: 16,
    backgroundColor: 'rgba(0,0,0,0.04)',
    zIndex: 2,
  },
  cornerShadowRight: {
    position: 'absolute',
    right: 0, top: 0, bottom: 0,
    width: 20,
    backgroundColor: 'rgba(0,0,0,0.06)',
    zIndex: 2,
  },
  wallArea: {
    justifyContent: 'flex-end',
    alignItems: 'flex-end',
    padding: 12,
  },
  pictureFrame: {
    position: 'absolute',
    left: 16,
    top: 8,
  },
  windowRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 0,
  },
  window: {
    marginHorizontal: 0,
  },
  lightBeam: {
    position: 'absolute',
    right: 40,
    top: -4,
    width: 60,
    height: 120,
    backgroundColor: colors.cream + '20',
    borderBottomLeftRadius: 60,
    borderBottomRightRadius: 60,
    transform: [{ skewX: '-5deg' }],
  },
  floorGridSvg: {
    position: 'absolute',
    top: 0,
    left: 0,
    zIndex: 0,
  },
  baseboard: {
    position: 'absolute',
    top: -2,
    left: 0,
    right: 0,
    height: 16,
    overflow: 'visible',
  },
  rug: {
    position: 'absolute',
    bottom: 40,
    alignSelf: 'center',
    opacity: 0.9,
  },
  vignetteContainer: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 2,
  },
  vignetteCornerTL: {
    position: 'absolute', top: 0, left: 0,
    width: 80, height: 80,
    backgroundColor: 'rgba(0,0,0,0.06)',
    borderBottomRightRadius: 50,
  },
  vignetteCornerTR: {
    position: 'absolute', top: 0, right: 0,
    width: 80, height: 80,
    backgroundColor: 'rgba(0,0,0,0.06)',
    borderBottomLeftRadius: 50,
  },
  vignetteCornerBL: {
    position: 'absolute', bottom: 0, left: 0,
    width: 80, height: 50,
    backgroundColor: 'rgba(0,0,0,0.05)',
    borderTopRightRadius: 40,
  },
  vignetteCornerBR: {
    position: 'absolute', bottom: 0, right: 0,
    width: 80, height: 50,
    backgroundColor: 'rgba(0,0,0,0.05)',
    borderTopLeftRadius: 40,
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
    alignItems: 'center',
  },
  petSprite: {
    alignItems: 'center',
  },
  petSpriteSelected: {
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
  toolbar: {
    height: 72,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    backgroundColor: '#3a2a1a',
    borderTopWidth: 1,
    borderTopColor: '#5a4a30',
  },
  toolbarInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 12,
    paddingRight: 12,
    borderRightWidth: 1,
    borderRightColor: '#5a4a30',
  },
  toolbarTextGroup: {
    marginLeft: 8,
  },
  toolbarScroll: {
    alignItems: 'center',
    gap: 4,
  },
  toolbarSlot: {
    width: 30,
    height: 26,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#5a4a30',
    borderRadius: 4,
    backgroundColor: '#4a3a2a',
    marginRight: 6,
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
