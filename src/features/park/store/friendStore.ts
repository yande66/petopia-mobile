/**
 * Friend Store - manages friendships and friend list
 */

import { create } from 'zustand';
import type { Friendship, FriendshipStatus, UserProfile } from '@shared/types';

export interface FriendInfo {
  userId: string;
  nickname: string;
  avatarConfig: any;
  isOnline: boolean;
  pets: number;
  lastActive: string;
}

interface FriendStore {
  friends: FriendInfo[];
  pendingRequests: FriendInfo[]; // incoming requests
  sentRequests: string[];        // userIds we sent requests to
  selectedFriendId: string | null;

  // Actions
  setFriends: (friends: FriendInfo[]) => void;
  addFriend: (friend: FriendInfo) => void;
  removeFriend: (userId: string) => void;
  setOnlineStatus: (userId: string, online: boolean) => void;
  addPendingRequest: (friend: FriendInfo) => void;
  removePendingRequest: (userId: string) => void;
  addSentRequest: (userId: string) => void;
  removeSentRequest: (userId: string) => void;
  selectFriend: (userId: string | null) => void;
}

export const useFriendStore = create<FriendStore>((set) => ({
  friends: [],
  pendingRequests: [],
  sentRequests: [],
  selectedFriendId: null,

  setFriends: (friends) => set({ friends }),

  addFriend: (friend) =>
    set((state) => ({
      friends: state.friends.some(f => f.userId === friend.userId)
        ? state.friends
        : [...state.friends, friend],
      pendingRequests: state.pendingRequests.filter(r => r.userId !== friend.userId),
    })),

  removeFriend: (userId) =>
    set((state) => ({
      friends: state.friends.filter(f => f.userId !== userId),
    })),

  setOnlineStatus: (userId, online) =>
    set((state) => ({
      friends: state.friends.map(f =>
        f.userId === userId ? { ...f, isOnline: online } : f
      ),
    })),

  addPendingRequest: (friend) =>
    set((state) => ({
      pendingRequests: state.pendingRequests.some(r => r.userId === friend.userId)
        ? state.pendingRequests
        : [...state.pendingRequests, friend],
    })),

  removePendingRequest: (userId) =>
    set((state) => ({
      pendingRequests: state.pendingRequests.filter(r => r.userId !== userId),
    })),

  addSentRequest: (userId) =>
    set((state) => ({
      sentRequests: state.sentRequests.includes(userId)
        ? state.sentRequests
        : [...state.sentRequests, userId],
    })),

  removeSentRequest: (userId) =>
    set((state) => ({
      sentRequests: state.sentRequests.filter(id => id !== userId),
    })),

  selectFriend: (userId) => set({ selectedFriendId: userId }),
}));
