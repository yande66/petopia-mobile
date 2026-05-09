/**
 * ParkScreen - The main park scene where pets socialize
 *
 * Features:
 * - Outdoor park environment (sky, grass, trees, bench)
 * - All online pets visible with owner name labels
 * - Tap pet → interaction menu (feed, like, photos, invite)
 * - Drag food item onto pets to feed them
 * - Bench area showing sitting players
 * - Event toast notifications
 * - Invitation accept/decline overlay
 * - Friends list accessible from header
 */

import React, { useState, useCallback, useEffect, useRef } from 'react';
import {
  View,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Dimensions,
  Animated as RNAnimated,
  type LayoutChangeEvent,
} from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
} from 'react-native-reanimated';
import { PixelText, PixelButton, PixelCard, PixelBadge, PixelModal, PixelIcon, PixelSpriteSVG, PixelShadow, DepthShadow } from '@shared/components';
import type { PixelIconName } from '@shared/components';
import { colors, spacing, tokens } from '@shared/constants/theme';
import { generatePetSprite, generateCloud, generateSun, generateTree, generateFlower, generateChair, generateAvatarSprite, generateButterfly, generateGrassTexture, generateLightSpot } from '@shared/utils/sprites';
import type { PetAvatarConfig } from '@shared/types';
import { usePetStore, useAuthStore } from '@shared/store';
import { usePark } from '@features/park/hooks/usePark';
import { useFriends } from '@features/park/hooks/useFriends';
import type { ParkPet, BenchUser } from '@shared/types';
import Svg, { Defs, LinearGradient, Stop, Rect } from 'react-native-svg';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const TILE = tokens.tileSize;

// ── Park Scene Constants ─────────────────────────────────────
const PARK_COLS = 18;
const PARK_ROWS = 12;
const SKY_ROWS = 3;

const DEFAULT_PET_CONFIG: PetAvatarConfig = {
  bodyShape: 'normal', color: 'brown', eyes: 'round',
  ears: 'pointy', tail: 'short', pattern: 'solid', accessory: 'none',
};

const PARK_INTERACTION_ICONS: Record<string, PixelIconName> = {
  feed: 'food',
  like: 'heart',
  play: 'play',
  photos: 'star',
  invite: 'chat',
  friend: 'plus',
  alreadyFriend: 'check',
};

interface ParkScreenProps {
  navigation: any;
}

export const ParkScreen: React.FC<ParkScreenProps> = ({ navigation }) => {
  const { pets } = usePetStore();
  const user = useAuthStore(s => s.user);
  const {
    parkPets,
    benchUsers,
    events,
    myParkPetId,
    isInPark,
    myPetPosition,
    inviteFrom,
    inviteTo,
    inviteStatus,
    getOwnerInfo,
    getPetInfo,
    enterPark,
    exitPark,
    moveMyPet,
    interactWithPet,
    inviteToBench,
    handleAcceptInvite,
    handleDeclineInvite,
    clearEvents,
  } = usePark();

  const {
    friends,
    pendingRequests,
    onlineCount,
    initFriends,
    sendFriendRequest,
    acceptFriendRequest,
    declineFriendRequest,
  } = useFriends();

  const [selectedTargetPetId, setSelectedTargetPetId] = useState<string | null>(null);
  const [showInteractionMenu, setShowInteractionMenu] = useState(false);
  const [showPhotoViewer, setShowPhotoViewer] = useState(false);
  const [menuPosition, setMenuPosition] = useState({ x: 0, y: 0 });
  const [layoutReady, setLayoutReady] = useState(false);
  const [parkSize, setParkSize] = useState({ width: SCREEN_WIDTH - 32, height: 400 });
  const [dayPhase, setDayPhase] = useState<'dawn' | 'day' | 'dusk' | 'night'>('day');

  // Day/night cycle
  useEffect(() => {
    const tick = () => {
      const h = new Date().getHours();
      if (h >= 6 && h < 8) setDayPhase('dawn');
      else if (h >= 8 && h < 17) setDayPhase('day');
      else if (h >= 17 && h < 20) setDayPhase('dusk');
      else setDayPhase('night');
    };
    tick();
    const iv = setInterval(tick, 60000);
    return () => clearInterval(iv);
  }, []);


  // Animations
  const benchGlow = useRef(new RNAnimated.Value(0)).current;
  const toastOpacity = useRef(new RNAnimated.Value(0)).current;
  const inviteSlide = useRef(new RNAnimated.Value(0)).current;

  // ── Zoom/Pan gestures ────────────────────────────────────────
  const parkZoom = useSharedValue(1);
  const parkPanX = useSharedValue(0);
  const parkPanY = useSharedValue(0);
  const savedZoom = useSharedValue(1);
  const savedPanX = useSharedValue(0);
  const savedPanY = useSharedValue(0);

  const parkTransformStyle = useAnimatedStyle(() => ({
    transform: [
      { translateX: parkPanX.value },
      { translateY: parkPanY.value },
      { scale: parkZoom.value },
    ],
  }));

  const pinchGesture = Gesture.Pinch()
    .onUpdate((e) => {
      parkZoom.value = Math.min(2, Math.max(0.5, savedZoom.value * e.scale));
    })
    .onEnd(() => {
      savedZoom.value = parkZoom.value;
    });

  const panGesture = Gesture.Pan()
    .minPointers(2)
    .onUpdate((e) => {
      parkPanX.value = savedPanX.value + e.translationX;
      parkPanY.value = savedPanY.value + e.translationY;
    })
    .onEnd(() => {
      savedPanX.value = parkPanX.value;
      savedPanY.value = parkPanY.value;
    });

  const parkGesture = Gesture.Simultaneous(pinchGesture, panGesture);

  // ── Butterfly AI ──────────────────────────────────────────────
  const butterflyRef = useRef({ x: 100, y: 80, targetX: 200, targetY: 100, wingFrame: 0, lastFrameTime: Date.now() });
  const [butterflyPos, setButterflyPos] = useState({ x: 100, y: 80, wingFrame: 0 });

  useEffect(() => {
    const interval = setInterval(() => {
      const bf = butterflyRef.current;
      const now = Date.now();
      // Flutter toward target
      const dx = bf.targetX - bf.x;
      const dy = bf.targetY - bf.y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist < 3) {
        // Pick new random target among flower positions
        bf.targetX = 40 + Math.random() * (parkSize.width - 80);
        bf.targetY = 30 + Math.random() * (parkSize.height * 0.5);
      } else {
        bf.x += (dx / dist) * 0.8;
        bf.y += (dy / dist) * 0.8;
      }
      bf.wingFrame = (bf.wingFrame + 1) % 2;
      setButterflyPos({ x: Math.round(bf.x), y: Math.round(bf.y), wingFrame: bf.wingFrame });
    }, 50);
    return () => clearInterval(interval);
  }, [parkSize]);

  // ── Plant sway animations ───────────────────────────────────
  const flowerSwayX = useSharedValue(0);
  const treeSwayX = useSharedValue(0);

  useEffect(() => {
    const iv = setInterval(() => {
      const t = Date.now() / 1000;
      flowerSwayX.value = Math.sin(t * 2.5) * 6;
      treeSwayX.value = Math.sin(t * 1.6) * 4.5;
    }, 50);
    return () => clearInterval(iv);
  }, [flowerSwayX, treeSwayX]);

  const flowerSwayStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: flowerSwayX.value }],
  }));
  const treeSwayStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: treeSwayX.value }],
  }));

  // Generate grass texture and light spots (memoized)
  const grassBg = React.useMemo(() => {
    if (!parkSize.width || !parkSize.height) return null;
    const gh = Math.floor(((PARK_ROWS - SKY_ROWS - 1) / PARK_ROWS) * parkSize.height);
    return generateGrassTexture(Math.ceil(parkSize.width / 3), Math.ceil(gh / 3));
  }, [parkSize.width, parkSize.height]);

  const lightSpotSprite = React.useMemo(() => generateLightSpot(), []);

  // Initialize
  useEffect(() => {
    initFriends();
  }, [initFriends]);

  // Auto-enter park with first pet
  useEffect(() => {
    if (!isInPark && pets.length > 0) {
      enterPark(pets[0].id);
    }
  }, [isInPark, pets, enterPark]);

  // Bench glow animation
  useEffect(() => {
    if (benchUsers.length > 0) {
      const anim = RNAnimated.loop(
        RNAnimated.sequence([
          RNAnimated.timing(benchGlow, { toValue: 1, duration: 1500, useNativeDriver: true }),
          RNAnimated.timing(benchGlow, { toValue: 0, duration: 1500, useNativeDriver: true }),
        ]),
      );
      anim.start();
      return () => anim.stop();
    }
  }, [benchUsers.length, benchGlow]);

  // Toast for events
  useEffect(() => {
    if (events.length > 0 && events[events.length - 1].type === 'join') {
      RNAnimated.sequence([
        RNAnimated.timing(toastOpacity, { toValue: 1, duration: 300, useNativeDriver: true }),
        RNAnimated.delay(2000),
        RNAnimated.timing(toastOpacity, { toValue: 0, duration: 500, useNativeDriver: true }),
      ]).start(() => clearEvents());
    }
  }, [events, toastOpacity, clearEvents]);

  // Invite overlay animation
  useEffect(() => {
    RNAnimated.timing(inviteSlide, {
      toValue: inviteStatus === 'received' ? 1 : 0,
      duration: 400,
      useNativeDriver: true,
    }).start();
  }, [inviteStatus, inviteSlide]);

  // ── Handlers ────────────────────────────────────────────────
  const handlePetTap = useCallback((parkPet: ParkPet, pageX: number, pageY: number) => {
    if (parkPet.ownerId === user?.userId) {
      // Tapped own pet - toggle selection
      setSelectedTargetPetId(prev => prev === parkPet.petId ? null : parkPet.petId);
      setShowInteractionMenu(false);
      return;
    }
    setSelectedTargetPetId(parkPet.petId);
    setMenuPosition({ x: pageX, y: pageY });
    setShowInteractionMenu(true);
  }, [user?.userId]);

  const handleFeed = useCallback((petId: string) => {
    interactWithPet(petId, 'feed');
    setShowInteractionMenu(false);
  }, [interactWithPet]);

  const handleLike = useCallback((petId: string) => {
    interactWithPet(petId, 'like');
    setShowInteractionMenu(false);
  }, [interactWithPet]);

  const handlePlay = useCallback((petId: string) => {
    interactWithPet(petId, 'play');
    setShowInteractionMenu(false);
  }, [interactWithPet]);

  const handleViewPhotos = useCallback((petId: string) => {
    setShowInteractionMenu(false);
    setShowPhotoViewer(true);
    // In production: fetch photos from Supabase Storage
  }, []);

  const handleInvite = useCallback((ownerId: string, ownerName: string) => {
    inviteToBench(ownerId);
    setShowInteractionMenu(false);
  }, [inviteToBench]);

  const handleAcceptInviteAction = useCallback(() => {
    handleAcceptInvite();
    if (inviteFrom) {
      navigation.navigate('BenchChat', { friendId: inviteFrom });
    }
  }, [handleAcceptInvite, inviteFrom, navigation]);

  const handleSwitchPet = useCallback(() => {
    if (pets.length <= 1) return;
    const currentIndex = pets.findIndex(p => p.id === myParkPetId);
    const nextPet = pets[(currentIndex + 1) % pets.length];
    exitPark();
    setTimeout(() => enterPark(nextPet.id), 100);
  }, [pets, myParkPetId, enterPark, exitPark]);

  const handleAddFriend = useCallback((userId: string) => {
    sendFriendRequest(userId);
    setShowInteractionMenu(false);
  }, [sendFriendRequest]);

  // ── Render helpers ──────────────────────────────────────────
  const renderParkPet = (parkPet: ParkPet) => {
    const petInfo = getPetInfo(parkPet.petId);
    const ownerInfo = getOwnerInfo(parkPet.ownerId);
    const isMine = parkPet.petId === myParkPetId;
    const isSelected = selectedTargetPetId === parkPet.petId;
    const pos = isMine ? myPetPosition : parkPet.position;

    return (
      <TouchableOpacity
        key={parkPet.petId}
        style={[
          styles.parkPetItem,
          {
            left: (pos.x / PARK_COLS) * (parkSize.width || 300),
            top: (pos.y / PARK_ROWS) * (parkSize.height || 300),
          },
          isMine && styles.myParkPet,
          isSelected && styles.parkPetSelected,
        ]}
        onPress={(e) => {
          const { pageX, pageY } = e.nativeEvent;
          handlePetTap(parkPet, pageX, pageY);
        }}
        activeOpacity={0.7}
      >
        <PixelSpriteSVG
          sprite={generatePetSprite(petInfo.species || 'dog', petInfo.avatarConfig || DEFAULT_PET_CONFIG)}
          size={48}
        />
        <DepthShadow entityWidth={48} depthFactor={Math.max(0, Math.min(1, pos.y / PARK_ROWS))} />
        <View style={styles.petNameTag}>
          <PixelText variant="caption" style={{ fontSize: 9 }} color={colors.textPrimary}>
            {petInfo.name}
          </PixelText>
        </View>
        <View style={styles.ownerTag}>
          {isMine ? (
            <PixelIcon name="user" size={10} />
          ) : (
            <PixelText variant="caption" style={{ fontSize: 8 }} color={colors.textMuted}>
              {ownerInfo.name}
            </PixelText>
          )}
        </View>
        {parkPet.state === 'play' && (
          <View style={styles.stateBubble}>
            <PixelIcon name="play" size={14} />
          </View>
        )}
      </TouchableOpacity>
    );
  };

  const isFriend = useCallback((userId: string) =>
    friends.some(f => f.userId === userId),
  [friends]);

  const renderInteractionMenu = () => {
    if (!showInteractionMenu || !selectedTargetPetId) return null;
    const parkPet = parkPets.find(p => p.petId === selectedTargetPetId);
    if (!parkPet) return null;
    const petInfo = getPetInfo(parkPet.petId);
    const ownerInfo = getOwnerInfo(parkPet.ownerId);
    const alreadyFriend = isFriend(parkPet.ownerId);

    return (
      <PixelModal
        visible={showInteractionMenu}
        onClose={() => setShowInteractionMenu(false)}
        title={petInfo.name}
      >
        <View style={styles.interactionGrid}>
          {([
            { icon: PARK_INTERACTION_ICONS.feed, label: '喂食', action: () => handleFeed(parkPet.petId) },
            { icon: PARK_INTERACTION_ICONS.like, label: '点赞', action: () => handleLike(parkPet.petId) },
            { icon: PARK_INTERACTION_ICONS.play, label: '玩耍', action: () => handlePlay(parkPet.petId) },
            { icon: PARK_INTERACTION_ICONS.photos, label: '照片集', action: () => handleViewPhotos(parkPet.petId) },
            { icon: PARK_INTERACTION_ICONS.invite, label: '邀请聊天', action: () => handleInvite(parkPet.ownerId, ownerInfo.name) },
            alreadyFriend
              ? { icon: PARK_INTERACTION_ICONS.alreadyFriend, label: '已是好友', action: () => {}, disabled: true }
              : { icon: PARK_INTERACTION_ICONS.friend, label: '加好友', action: () => handleAddFriend(parkPet.ownerId) },
          ] as const).map((item, i) => (
            <TouchableOpacity
              key={i}
              style={[styles.interactionItem, item.label === '已是好友' && styles.interactionItemDisabled]}
              onPress={item.action}
              disabled={'disabled' in item && item.disabled}
            >
              <PixelIcon name={item.icon} size={28} />
              <PixelText variant="caption" color={item.label === '已是好友' ? colors.textMuted : colors.textSecondary}>
                {item.label}
              </PixelText>
            </TouchableOpacity>
          ))}
        </View>
      </PixelModal>
    );
  };

  const handleLayout = (e: LayoutChangeEvent) => {
    const { width: w, height: h } = e.nativeEvent.layout;
    if (w > 0 && h > 0) {
      setParkSize({ width: w, height: h });
      setLayoutReady(true);
    }
  };

  // ── Main Render ─────────────────────────────────────────────
  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <PixelText variant="h2" color={colors.brownDark}>
            中央公园
          </PixelText>
          <PixelText variant="caption" color={colors.textSecondary}>
            在线 {parkPets.length} 只宠物 · {benchUsers.length} 人在长椅 · {onlineCount} 好友在线
          </PixelText>
        </View>
        <View style={styles.headerActions}>
          {pets.length > 1 && isInPark && (
            <TouchableOpacity style={styles.switchBtn} onPress={handleSwitchPet}>
              <PixelText variant="caption" color={colors.wood}>换宠</PixelText>
            </TouchableOpacity>
          )}
          {isInPark && (
            <TouchableOpacity style={styles.leaveBtn} onPress={exitPark}>
              <PixelText variant="caption" color={colors.error}>退出</PixelText>
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* Park Canvas */}
      <View style={styles.parkCanvas} onLayout={handleLayout}>
        <GestureDetector gesture={parkGesture}>
          <Animated.View style={[{ flex: 1 }, parkTransformStyle]}>
            {/* Sky with SVG gradient */}
            <View style={[styles.skyArea, { height: (SKY_ROWS / PARK_ROWS) * parkSize.height }]}>
              {(() => {
                const skyH = (SKY_ROWS / PARK_ROWS) * parkSize.height;
                return (
                  <Svg width={parkSize.width} height={skyH} style={styles.skySvg}>
                    <Defs>
                      <LinearGradient id="skyGrad" x1="0" y1="0" x2="0" y2="1">
                        <Stop offset="0" stopColor="rgb(120,180,210)" />
                        <Stop offset="0.35" stopColor="rgb(135,190,220)" />
                        <Stop offset="0.7" stopColor="rgb(148,200,225)" />
                        <Stop offset="1" stopColor="rgb(160,210,230)" />
                      </LinearGradient>
                    </Defs>
                    <Rect x="0" y="0" width={parkSize.width} height={skyH} fill="url(#skyGrad)" />
                  </Svg>
                );
              })()}
              {/* Clouds */}
              <View style={[styles.cloud, { top: 10, left: 40 }]}>
                <PixelSpriteSVG sprite={generateCloud('big')} size={64} />
              </View>
              <View style={styles.sun}>
                <PixelSpriteSVG sprite={generateSun()} size={40} />
              </View>
              <View style={[styles.cloud, { top: 24, right: 30 }]}>
                <PixelSpriteSVG sprite={generateCloud('small')} size={40} />
              </View>
            </View>

            {/* Trees line with sway */}
            <Animated.View style={[styles.treeLine, treeSwayStyle]}>
              {[0, 1, 2, 3, 4].map(i => (
                <View key={i} style={{ position: 'relative' }}>
                  <PixelSpriteSVG
                    sprite={generateTree(i % 2 === 0 ? 'round' : 'pine')}
                    size={56}
                  />
                  {/* Light spots under each tree */}
                  {[0, 1, 2].map(j => (
                    <View key={`ls-${i}-${j}`} style={{
                      position: 'absolute',
                      left: 4 + (j % 3) * 16,
                      top: 48 + (j % 2) * 8,
                      opacity: 0.10 + (i + j) * 0.01,
                    }}>
                      <PixelSpriteSVG sprite={lightSpotSprite} size={18 + j * 6} />
                    </View>
                  ))}
                </View>
              ))}
            </Animated.View>

            {/* Park ground with grass texture + pets */}
            <View style={[styles.groundArea, { height: ((PARK_ROWS - SKY_ROWS - 1) / PARK_ROWS) * parkSize.height }]}>
              {/* Grass texture overlay */}
              {grassBg && (
                <PixelSpriteSVG
                  sprite={grassBg}
                  size={Math.min(parkSize.width, grassBg.width * 3)}
                />
              )}

              {/* Flowers with sway */}
              <Animated.View style={[styles.grassPatches, flowerSwayStyle]}>
                {[0, 1, 2, 3, 4].map(i => (
                  <View key={i} style={[styles.grassPatch, {
                    left: (i % 3) * 70 + 40,
                    top: Math.floor(i / 3) * 60 + 30,
                  }]}>
                    <PixelSpriteSVG
                      sprite={generateFlower(['red', 'yellow', 'white', 'pink'][i % 4] as 'red' | 'yellow' | 'white' | 'pink')}
                      size={20}
                    />
                  </View>
                ))}
              </Animated.View>

              {/* Butterfly */}
              <View
                style={[
                  styles.butterfly,
                  { left: butterflyPos.x, top: butterflyPos.y },
                ]}
                pointerEvents="none"
              >
                <PixelSpriteSVG sprite={generateButterfly()} size={18} />
              </View>

              {/* All pets */}
              {layoutReady && parkPets.map(parkPet => renderParkPet(parkPet))}

              {/* My pet arrow indicator */}
              {isInPark && myParkPetId && (
                <View
                  style={[
                    styles.myPetIndicator,
                    {
                      left: (myPetPosition.x / PARK_COLS) * parkSize.width - 8,
                      top: (myPetPosition.y / PARK_ROWS) * parkSize.height - 16,
                    },
                  ]}
                  pointerEvents="none"
                >
                  <PixelIcon name="arrow-left" size={14} />
                </View>
              )}

              {/* Bench area */}
              <View style={styles.benchArea}>
                <RNAnimated.View style={[
                  styles.benchGlowEffect,
                  { opacity: benchGlow.interpolate({ inputRange: [0, 1], outputRange: [0.1, 0.3] }) },
                ]} />
                <TouchableOpacity
                  style={styles.bench}
                  onPress={() => {
                    if (benchUsers.length > 0) {
                      navigation.navigate('BenchChat', { friendId: benchUsers[0].userId });
                    }
                  }}
                  activeOpacity={0.8}
                >
                  <PixelSpriteSVG sprite={generateChair()} size={36} />
                  <PixelText variant="caption" color={colors.brownDark}>公园长椅</PixelText>
                  <View style={styles.benchOccupants}>
                    {benchUsers.map(bu => (
                      <View key={bu.userId} style={styles.benchOccupant}>
                        <PixelSpriteSVG
                          sprite={generateAvatarSprite({
                            skinTone: 'warm', eyes: 'round', hair: 'short',
                            hairColor: '#4A3528', outfit: 'casual', accessory: 'none',
                          })}
                          size={22}
                        />
                        <PixelText variant="caption" style={{ fontSize: 8 }} color={colors.textSecondary}>
                          {bu.nickname}
                        </PixelText>
                        {bu.isChatting && <PixelIcon name="chat" size={12} />}
                      </View>
                    ))}
                    {benchUsers.length === 0 && (
                      <PixelText variant="caption" color={colors.textMuted}>
                        空位
                      </PixelText>
                    )}
                  </View>
                </TouchableOpacity>
              </View>
            </View>
          </Animated.View>
        </GestureDetector>

        {/* Day/night tint overlay */}
        <View
          style={[styles.dayNightOverlay, {
            backgroundColor:
              dayPhase === 'dawn' ? colors.dawnTint + '18' :
              dayPhase === 'dusk' ? colors.duskTint + '1A' :
              dayPhase === 'night' ? colors.nightTint + '22' :
              'transparent',
          }]}
          pointerEvents="none"
        />

        {/* Vignette: darken screen corners */}
        <View style={styles.vignetteContainer} pointerEvents="none">
          <View style={styles.vignetteCornerTL} />
          <View style={styles.vignetteCornerTR} />
          <View style={styles.vignetteCornerBL} />
          <View style={styles.vignetteCornerBR} />
        </View>
      </View>

      {/* Event toast */}
      <RNAnimated.View style={[styles.toast, { opacity: toastOpacity }]} pointerEvents="none">
        {events.length > 0 && events[events.length - 1].type === 'join' && (
          <PixelCard variant="elevated" style={styles.toastCard}>
            <PixelText variant="body" color={colors.wood}>
              {events[events.length - 1].sourcePetName} 进入了公园！
            </PixelText>
          </PixelCard>
        )}
      </RNAnimated.View>

      {/* Invite received overlay */}
      {inviteStatus === 'received' && (
        <RNAnimated.View
          style={[
            styles.inviteOverlay,
            {
              transform: [{
                translateY: inviteSlide.interpolate({
                  inputRange: [0, 1],
                  outputRange: [200, 0],
                }),
              }],
            },
          ]}
        >
          <PixelCard variant="elevated" style={styles.inviteCard}>
            <PixelIcon name="chat" size={28} />
            <PixelText variant="h3" color={colors.brownDark} align="center">
              {getOwnerInfo(inviteFrom || '').name} 邀请你到长椅聊天
            </PixelText>
            <View style={styles.inviteActions}>
              <PixelButton variant="outline" size="md" title="稍后" onPress={handleDeclineInvite} />
              <PixelButton variant="primary" size="md" iconName="chat" title="去聊天" onPress={handleAcceptInviteAction} />
            </View>
          </PixelCard>
        </RNAnimated.View>
      )}

      {/* Interaction menu modal */}
      {renderInteractionMenu()}

      {/* Photo viewer modal */}
      <PixelModal
        visible={showPhotoViewer}
        onClose={() => setShowPhotoViewer(false)}
        title="照片集"
      >
        <View style={styles.photoGrid}>
          {[1, 2, 3, 4].map(i => (
            <View key={i} style={styles.photoThumb}>
              <PixelIcon name="star" size={24} />
            </View>
          ))}
        </View>
        <PixelText variant="body" color={colors.textMuted} align="center" style={{ marginTop: 8 }}>
          这只宠物还没有公开照片
        </PixelText>
      </PixelModal>

      {/* Pending friend requests */}
      {pendingRequests.length > 0 && (
        <View style={styles.friendRequestBar}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
            <PixelIcon name="plus" size={14} />
            <PixelText variant="body" color={colors.wood}>
              {pendingRequests.length} 个好友请求
            </PixelText>
          </View>
          <View style={styles.friendRequestActions}>
            {pendingRequests.map(req => (
              <View key={req.userId} style={styles.friendRequestItem}>
                <PixelText variant="caption" color={colors.textSecondary}>
                  {req.nickname}
                </PixelText>
                <TouchableOpacity onPress={() => acceptFriendRequest(req.userId)}>
                  <PixelText variant="caption" color={colors.success}>接受</PixelText>
                </TouchableOpacity>
                <TouchableOpacity onPress={() => declineFriendRequest(req.userId)}>
                  <PixelText variant="caption" color={colors.error}>拒绝</PixelText>
                </TouchableOpacity>
              </View>
            ))}
          </View>
        </View>
      )}

      {/* Bottom park controls */}
      {!isInPark && pets.length > 0 && (
        <View style={styles.enterParkBar}>
          <PixelButton
            variant="primary"
            size="lg"
            iconName="park"
            title="带宠物进公园"
            onPress={() => enterPark(pets[0].id)}
            fullWidth
          />
        </View>
      )}
    </View>
  );
};

// ── Styles ────────────────────────────────────────────────────
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.cream },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    paddingHorizontal: spacing.md,
    paddingTop: spacing.sm,
    paddingBottom: spacing.xs,
  },
  headerActions: { flexDirection: 'row', gap: spacing.sm },
  switchBtn: {
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
    borderWidth: 2,
    borderColor: colors.border,
    borderRadius: 8,
    backgroundColor: colors.surface,
  },
  leaveBtn: {
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
    borderWidth: 2,
    borderColor: colors.error,
    borderRadius: 8,
  },

  dayNightOverlay: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 3,
  },
  vignetteContainer: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 2,
  },
  vignetteCornerTL: {
    position: 'absolute', top: 0, left: 0,
    width: 60, height: 60,
    backgroundColor: 'rgba(0,0,0,0.06)',
    borderBottomRightRadius: 40,
  },
  vignetteCornerTR: {
    position: 'absolute', top: 0, right: 0,
    width: 60, height: 60,
    backgroundColor: 'rgba(0,0,0,0.06)',
    borderBottomLeftRadius: 40,
  },
  vignetteCornerBL: {
    position: 'absolute', bottom: 0, left: 0,
    width: 60, height: 40,
    backgroundColor: 'rgba(0,0,0,0.05)',
    borderTopRightRadius: 30,
  },
  vignetteCornerBR: {
    position: 'absolute', bottom: 0, right: 0,
    width: 60, height: 40,
    backgroundColor: 'rgba(0,0,0,0.05)',
    borderTopLeftRadius: 30,
  },

  // Park canvas
  parkCanvas: {
    flex: 1,
    marginHorizontal: spacing.md,
    borderWidth: 3,
    borderColor: colors.woodDark,
    borderRadius: 4,
    overflow: 'hidden',
  },
  skyArea: {
    backgroundColor: '#9DD0EC',
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  skySvg: {
    position: 'absolute',
    top: 0,
    left: 0,
  },
  skyStrip: {
    position: 'absolute',
    left: 0,
    right: 0,
  },
  cloud: { position: 'absolute', top: 10, opacity: 0.7 },
  sun: { position: 'absolute', top: 5, right: 30 },
  treeLine: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'flex-end',
    paddingHorizontal: 16,
    marginTop: -24,
    zIndex: 2,
  },
  groundArea: {
    backgroundColor: colors.grass + '30',
    position: 'relative',
  },
  grassPatches: {
    ...StyleSheet.absoluteFillObject,
    opacity: 0.5,
  },
  grassPatch: { position: 'absolute' },
  butterfly: {
    position: 'absolute',
    zIndex: 15,
  },

  // Pets
  parkPetItem: {
    position: 'absolute',
    alignItems: 'center',
    width: 56,
    height: 72,
    zIndex: 5,
  },
  myParkPet: {
    zIndex: 10,
  },
  parkPetSelected: {
    zIndex: 15,
  },
  petNameTag: {
    backgroundColor: colors.surface + 'E0',
    paddingHorizontal: 3,
    paddingVertical: 1,
    borderRadius: 2,
    borderWidth: 1,
    borderColor: colors.border,
    marginTop: -4,
  },
  ownerTag: {
    backgroundColor: colors.creamDark + 'CC',
    paddingHorizontal: 3,
    paddingVertical: 1,
    borderRadius: 2,
    marginTop: 1,
  },
  stateBubble: {
    position: 'absolute',
    top: -12,
    right: -4,
  },
  myPetIndicator: {
    position: 'absolute',
    zIndex: 20,
  },

  // Bench
  benchArea: {
    position: 'absolute',
    bottom: 12,
    right: 12,
    alignItems: 'center',
  },
  benchGlowEffect: {
    position: 'absolute',
    width: 100,
    height: 80,
    backgroundColor: '#FFE040',
    borderRadius: 40,
  },
  bench: {
    alignItems: 'center',
    padding: spacing.sm,
    borderWidth: 2,
    borderColor: colors.wood,
    borderRadius: 8,
    backgroundColor: colors.surface + 'E0',
    minWidth: 90,
    gap: 4,
  },
  benchOccupants: {
    flexDirection: 'row',
    gap: 4,
    alignItems: 'center',
  },
  benchOccupant: { alignItems: 'center', gap: 1 },

  // Toast
  toast: {
    position: 'absolute',
    top: 80,
    alignSelf: 'center',
    zIndex: 50,
  },
  toastCard: { paddingHorizontal: spacing.md, paddingVertical: spacing.sm },

  // Invite overlay
  inviteOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: spacing.md,
    zIndex: 60,
  },
  inviteCard: {
    alignItems: 'center',
    gap: spacing.sm,
    padding: spacing.lg,
  },
  inviteActions: {
    flexDirection: 'row',
    gap: spacing.md,
    marginTop: spacing.sm,
  },

  // Interaction menu
  interactionGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  interactionItem: {
    width: '30%',
    padding: spacing.sm,
    borderWidth: 2,
    borderColor: colors.border,
    borderRadius: 8,
    backgroundColor: colors.surfaceAlt,
    alignItems: 'center',
    gap: 4,
  },
  interactionItemDisabled: {
    opacity: 0.5,
  },

  // Photo viewer
  photoGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    justifyContent: 'center',
  },
  photoThumb: {
    width: 72,
    height: 72,
    borderWidth: 2,
    borderColor: colors.border,
    borderRadius: 4,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.surfaceDark,
  },

  // Friend requests
  friendRequestBar: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    backgroundColor: colors.surface,
    borderTopWidth: 2,
    borderTopColor: colors.border,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  friendRequestActions: { flexDirection: 'row', gap: spacing.sm },
  friendRequestItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },

  // Enter park
  enterParkBar: {
    padding: spacing.md,
    paddingBottom: spacing.xl,
  },
});
