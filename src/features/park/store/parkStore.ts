/**
 * Park Store - manages the real-time park session state
 *
 * Tracks:
 * - Online pets in the park (from all players)
 * - Bench users (players sitting on the bench)
 * - Park events (interactions happening in real-time)
 * - Invitation state
 */

import { create } from 'zustand';
import type { Pet, ParkPet, BenchUser } from '@shared/types';

export interface ParkEvent {
  id: string;
  type: 'feed' | 'like' | 'play' | 'join' | 'leave';
  sourcePetId: string;
  sourcePetName: string;
  targetPetId?: string;
  timestamp: number;
  position?: { x: number; y: number };
}

interface ParkStore {
  // Online pets currently in the park
  parkPets: ParkPet[];
  // Players sitting on bench
  benchUsers: BenchUser[];
  // Recent park events (for toast notifications)
  events: ParkEvent[];
  // Player's pet currently in park
  myParkPetId: string | null;
  // Is player currently in park
  isInPark: boolean;
  // Invitation state
  inviteFrom: string | null; // userId who invited us
  inviteTo: string | null;   // userId we invited
  inviteStatus: 'none' | 'sent' | 'received' | 'accepted';

  // Actions
  joinPark: (petId: string) => void;
  leavePark: () => void;
  addParkPet: (pet: ParkPet) => void;
  removeParkPet: (petId: string) => void;
  updateParkPet: (petId: string, updates: Partial<ParkPet>) => void;
  addBenchUser: (user: BenchUser) => void;
  removeBenchUser: (userId: string) => void;
  addEvent: (event: ParkEvent) => void;
  clearEvents: () => void;
  sendInvite: (userId: string) => void;
  receiveInvite: (userId: string) => void;
  acceptInvite: () => void;
  declineInvite: () => void;
  resetPark: () => void;
}

export const useParkStore = create<ParkStore>((set) => ({
  parkPets: [],
  benchUsers: [],
  events: [],
  myParkPetId: null,
  isInPark: false,
  inviteFrom: null,
  inviteTo: null,
  inviteStatus: 'none',

  joinPark: (petId) =>
    set({
      myParkPetId: petId,
      isInPark: true,
      inviteStatus: 'none',
      inviteFrom: null,
      inviteTo: null,
    }),

  leavePark: () =>
    set({
      myParkPetId: null,
      isInPark: false,
      inviteStatus: 'none',
    }),

  addParkPet: (pet) =>
    set((state) => ({
      parkPets: state.parkPets.some(p => p.petId === pet.petId)
        ? state.parkPets
        : [...state.parkPets, pet],
    })),

  removeParkPet: (petId) =>
    set((state) => ({
      parkPets: state.parkPets.filter(p => p.petId !== petId),
    })),

  updateParkPet: (petId, updates) =>
    set((state) => ({
      parkPets: state.parkPets.map(p =>
        p.petId === petId ? { ...p, ...updates } : p
      ),
    })),

  addBenchUser: (user) =>
    set((state) => ({
      benchUsers: state.benchUsers.some(u => u.userId === user.userId)
        ? state.benchUsers
        : [...state.benchUsers, user],
    })),

  removeBenchUser: (userId) =>
    set((state) => ({
      benchUsers: state.benchUsers.filter(u => u.userId !== userId),
    })),

  addEvent: (event) =>
    set((state) => ({
      events: [...state.events.slice(-49), event], // keep last 50
    })),

  clearEvents: () => set({ events: [] }),

  sendInvite: (userId) =>
    set({ inviteTo: userId, inviteStatus: 'sent' }),

  receiveInvite: (userId) =>
    set({ inviteFrom: userId, inviteStatus: 'received' }),

  acceptInvite: () =>
    set({ inviteStatus: 'accepted' }),

  declineInvite: () =>
    set({ inviteStatus: 'none', inviteFrom: null, inviteTo: null }),

  resetPark: () =>
    set({
      parkPets: [],
      benchUsers: [],
      events: [],
      myParkPetId: null,
      isInPark: false,
      inviteFrom: null,
      inviteTo: null,
      inviteStatus: 'none',
    }),
}));
