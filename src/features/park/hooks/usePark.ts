/**
 * usePark - Real-time park session hook
 *
 * Manages park join/leave, pet presence sync via Supabase Realtime,
 * and park events (feed, like, etc.)
 *
 * In production, this would connect to Supabase Realtime channels.
 * For development, it simulates multiplayer with mock data.
 */

import { useCallback, useEffect, useRef, useState } from 'react';
import { useParkStore, type ParkEvent } from '@features/park/store/parkStore';
import { usePetStore, useAuthStore } from '@shared/store';
import { supabase } from '@shared/utils/supabase';
import type { ParkPet, BenchUser, PetAvatarConfig } from '@shared/types';

// ── Mock other players' pets ─────────────────────────────────
const MOCK_OTHER_PETS: ParkPet[] = [
  {
    petId: 'park_cat_001',
    ownerId: 'user_catlover',
    position: { x: 3, y: 6 },
    state: 'idle',
  },
  {
    petId: 'park_dog_002',
    ownerId: 'user_dogwalker',
    position: { x: 10, y: 5 },
    state: 'play',
  },
  {
    petId: 'park_bunny_003',
    ownerId: 'user_bunnylove',
    position: { x: 7, y: 8 },
    state: 'idle',
  },
  {
    petId: 'park_hamster_004',
    ownerId: 'user_hamsterfan',
    position: { x: 14, y: 7 },
    state: 'eat',
  },
];

const MOCK_BENCH_USERS: BenchUser[] = [
  {
    userId: 'user_catlover',
    nickname: '猫控少女',
    avatarConfig: { skinTone: 'fair', eyes: 'big', hair: 'long', hairColor: '#8B4513', outfit: 'dress', accessory: 'ribbon' },
    isChatting: false,
  },
  {
    userId: 'user_dogwalker',
    nickname: '遛狗达人',
    avatarConfig: { skinTone: 'tan', eyes: 'sparkle', hair: 'short', hairColor: '#4A3528', outfit: 'hoodie', accessory: 'none' },
    isChatting: true,
  },
];

const MOCK_OWNER_NAMES: Record<string, { name: string; avatar: string }> = {
  'user_catlover': { name: '猫控少女', avatar: '女' },
  'user_dogwalker': { name: '遛狗达人', avatar: '男' },
  'user_bunnylove': { name: '软萌兔兔', avatar: '童' },
  'user_hamsterfan': { name: '仓鼠乐园', avatar: '童' },
};

const MOCK_PET_NAMES: Record<string, { name: string; species: string; emoji: string; avatarConfig: PetAvatarConfig }> = {
  'park_cat_001': { name: '小布丁', species: 'cat', emoji: '猫', avatarConfig: { bodyShape: 'slim', color: 'white', eyes: 'round', ears: 'pointy', tail: 'short', pattern: 'spotted', accessory: 'none' } },
  'park_dog_002': { name: '旺财', species: 'dog', emoji: '犬', avatarConfig: { bodyShape: 'normal', color: 'golden', eyes: 'round', ears: 'floppy', tail: 'short', pattern: 'solid', accessory: 'collar' } },
  'park_bunny_003': { name: '汤圆', species: 'rabbit', emoji: '兔', avatarConfig: { bodyShape: 'chubby', color: 'cream', eyes: 'big', ears: 'pointy', tail: 'short', pattern: 'solid', accessory: 'none' } },
  'park_hamster_004': { name: '饭团', species: 'hamster', emoji: '鼠', avatarConfig: { bodyShape: 'chubby', color: 'orange', eyes: 'sleepy', ears: 'short', tail: 'short', pattern: 'solid', accessory: 'none' } },
};

export function usePark() {
  const {
    parkPets,
    benchUsers,
    events,
    myParkPetId,
    isInPark,
    inviteFrom,
    inviteTo,
    inviteStatus,
    joinPark,
    leavePark,
    addParkPet,
    removeParkPet,
    updateParkPet,
    addBenchUser,
    removeBenchUser,
    addEvent,
    clearEvents,
    sendInvite,
    receiveInvite,
    acceptInvite,
    declineInvite,
  } = useParkStore();

  const { pets } = usePetStore();
  const user = useAuthStore(s => s.user);

  const [myPetPosition, setMyPetPosition] = useState({ x: 8, y: 9 });
  const parkChannelRef = useRef<any>(null);

  // ── Join park ──────────────────────────────────────────────
  const enterPark = useCallback((petId: string) => {
    joinPark(petId);

    // Add mock pets
    MOCK_OTHER_PETS.forEach(p => addParkPet(p));
    MOCK_BENCH_USERS.forEach(u => addBenchUser(u));

    // In production: subscribe to Supabase Realtime channel
    // parkChannelRef.current = supabase
    //   .channel('park-session')
    //   .on('presence', { event: 'join' }, ({ newPresences }) => ...)
    //   .on('presence', { event: 'leave' }, ({ leftPresences }) => ...)
    //   .subscribe()

    addEvent({
      id: `join_${Date.now()}`,
      type: 'join',
      sourcePetId: petId,
      sourcePetName: pets.find(p => p.id === petId)?.name || '宠物',
      timestamp: Date.now(),
      position: myPetPosition,
    });
  }, [joinPark, addParkPet, addBenchUser, addEvent, pets, myPetPosition]);

  // ── Leave park ─────────────────────────────────────────────
  const exitPark = useCallback(() => {
    if (myParkPetId) {
      addEvent({
        id: `leave_${Date.now()}`,
        type: 'leave',
        sourcePetId: myParkPetId,
        sourcePetName: pets.find(p => p.id === myParkPetId)?.name || '宠物',
        timestamp: Date.now(),
      });
    }
    leavePark();
    // parkChannelRef.current?.unsubscribe()
  }, [myParkPetId, leavePark, addEvent, pets]);

  // ── Move my pet in park ───────────────────────────────────
  const moveMyPet = useCallback((x: number, y: number) => {
    setMyPetPosition({ x, y });
    // In production: broadcast position to channel
    // parkChannelRef.current?.track({ position: { x, y } })
  }, []);

  // ── Interact with another pet ──────────────────────────────
  const interactWithPet = useCallback((
    targetPetId: string,
    type: 'feed' | 'like' | 'play',
  ) => {
    if (!myParkPetId) return;
    const myPet = pets.find(p => p.id === myParkPetId);
    const targetName = MOCK_PET_NAMES[targetPetId]?.name || '宠物';

    addEvent({
      id: `interact_${Date.now()}`,
      type,
      sourcePetId: myParkPetId,
      sourcePetName: myPet?.name || '宠物',
      targetPetId,
      timestamp: Date.now(),
    });

    // Visual feedback: target pet reacts
    updateParkPet(targetPetId, {
      state: type === 'play' ? 'play' : 'idle',
    });

    // In production: send interaction via Supabase
    // await supabase.from('park_interactions').insert({ ... })
  }, [myParkPetId, pets, addEvent, updateParkPet]);

  // ── Invite owner to bench ──────────────────────────────────
  const inviteToBench = useCallback((userId: string) => {
    sendInvite(userId);
    // In production: send invite via Realtime direct message
  }, [sendInvite]);

  const handleAcceptInvite = useCallback(() => {
    acceptInvite();
    // Returns the user IDs for navigation to bench chat
  }, [acceptInvite]);

  const handleDeclineInvite = useCallback(() => {
    declineInvite();
  }, [declineInvite]);

  // ── Simulate other pets moving ─────────────────────────────
  useEffect(() => {
    if (!isInPark) return;

    const interval = setInterval(() => {
      MOCK_OTHER_PETS.forEach((mockPet, i) => {
        const dx = (Math.sin(Date.now() / 3000 + i) * 0.5);
        const dy = (Math.cos(Date.now() / 4000 + i) * 0.3);
        updateParkPet(mockPet.petId, {
          position: {
            x: mockPet.position.x + dx,
            y: mockPet.position.y + dy,
          },
          state: Math.random() > 0.9
            ? (['play', 'idle', 'eat'][Math.floor(Math.random() * 3)] as any)
            : mockPet.state,
        });
      });
    }, 2000);

    return () => clearInterval(interval);
  }, [isInPark, updateParkPet]);

  return {
    // State
    parkPets,
    benchUsers,
    events,
    myParkPetId,
    isInPark,
    myPetPosition,
    inviteFrom,
    inviteTo,
    inviteStatus,
    // Mock data helpers
    getOwnerInfo: (ownerId: string) => MOCK_OWNER_NAMES[ownerId] || { name: '未知玩家', avatar: '人' },
    getPetInfo: (petId: string) => MOCK_PET_NAMES[petId] || { name: '宠物', species: 'dog', emoji: '・', avatarConfig: { bodyShape: 'normal', color: 'brown', eyes: 'round', ears: 'pointy', tail: 'short', pattern: 'solid', accessory: 'none' } as PetAvatarConfig },
    // Actions
    enterPark,
    exitPark,
    moveMyPet,
    interactWithPet,
    inviteToBench,
    handleAcceptInvite,
    handleDeclineInvite,
    clearEvents,
  };
}
