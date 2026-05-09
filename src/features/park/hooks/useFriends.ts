/**
 * useFriends - Friend system hook
 *
 * Manages friend list, friend requests, and friend-related actions.
 * In production, synced via Supabase.
 */

import { useCallback, useMemo } from 'react';
import { useFriendStore, type FriendInfo } from '@features/park/store/friendStore';

// ── Mock friends ─────────────────────────────────────────────
const MOCK_FRIENDS: FriendInfo[] = [
  {
    userId: 'user_catlover',
    nickname: '猫控少女',
    avatarConfig: { skinTone: 'fair', eyes: 'big', hair: 'long', hairColor: '#8B4513', outfit: 'dress', accessory: 'ribbon' },
    isOnline: true,
    pets: 2,
    lastActive: new Date().toISOString(),
  },
  {
    userId: 'user_dogwalker',
    nickname: '遛狗达人',
    avatarConfig: { skinTone: 'tan', eyes: 'sparkle', hair: 'short', hairColor: '#4A3528', outfit: 'hoodie', accessory: 'none' },
    isOnline: true,
    pets: 1,
    lastActive: new Date().toISOString(),
  },
  {
    userId: 'user_bunnylove',
    nickname: '软萌兔兔',
    avatarConfig: { skinTone: 'warm', eyes: 'round', hair: 'ponytail', hairColor: '#6B4F3A', outfit: 'overalls', accessory: 'hat' },
    isOnline: false,
    pets: 3,
    lastActive: '2026-05-06T18:30:00',
  },
];

const MOCK_PENDING: FriendInfo[] = [
  {
    userId: 'user_petmaster',
    nickname: '宠物大师',
    avatarConfig: { skinTone: 'brown', eyes: 'pixel', hair: 'messy', hairColor: '#2A2A2A', outfit: 'casual', accessory: 'glasses' },
    isOnline: false,
    pets: 4,
    lastActive: '2026-05-07T09:00:00',
  },
];

export function useFriends() {
  const {
    friends,
    pendingRequests,
    sentRequests,
    selectedFriendId,
    setFriends,
    addFriend,
    removeFriend,
    setOnlineStatus,
    addPendingRequest,
    removePendingRequest,
    addSentRequest,
    removeSentRequest,
    selectFriend,
  } = useFriendStore();

  // ── Initialize mock data ──────────────────────────────────
  const initFriends = useCallback(() => {
    if (friends.length === 0) {
      setFriends(MOCK_FRIENDS);
      MOCK_PENDING.forEach(r => addPendingRequest(r));
    }
  }, [friends.length, setFriends, addPendingRequest]);

  // ── Send friend request ───────────────────────────────────
  const sendFriendRequest = useCallback((userId: string) => {
    addSentRequest(userId);
    // In production:
    // await supabase.from('friendships').insert({
    //   user_a_id: currentUser.id,
    //   user_b_id: userId,
    //   status: 'pending'
    // })
  }, [addSentRequest]);

  // ── Accept friend request ─────────────────────────────────
  const acceptFriendRequest = useCallback((userId: string) => {
    const request = pendingRequests.find(r => r.userId === userId);
    if (request) {
      addFriend({ ...request, isOnline: false });
      removePendingRequest(userId);
    }
    // In production: update friendship status in Supabase
  }, [pendingRequests, addFriend, removePendingRequest]);

  // ── Decline friend request ────────────────────────────────
  const declineFriendRequest = useCallback((userId: string) => {
    removePendingRequest(userId);
  }, [removePendingRequest]);

  // ── Remove friend ─────────────────────────────────────────
  const unfriend = useCallback((userId: string) => {
    removeFriend(userId);
  }, [removeFriend]);

  // ── Visit friend's home ───────────────────────────────────
  const visitFriendHome = useCallback((userId: string) => {
    selectFriend(userId);
    // Navigate to friend home screen
    return userId;
  }, [selectFriend]);

  // ── Online friends count ──────────────────────────────────
  const onlineCount = useMemo(
    () => friends.filter(f => f.isOnline).length,
    [friends],
  );

  return {
    friends,
    pendingRequests,
    sentRequests,
    selectedFriendId,
    onlineCount,
    totalCount: friends.length,
    pendingCount: pendingRequests.length,
    // Actions
    initFriends,
    sendFriendRequest,
    acceptFriendRequest,
    declineFriendRequest,
    unfriend,
    visitFriendHome,
    selectFriend,
    setOnlineStatus,
  };
}
