import type { PersonalityId } from '@shared/constants/theme';

// ── User & Auth ──────────────────────────────────────────────
export interface UserProfile {
  id: string;
  userId: string;
  nickname: string;
  avatarSeed: number;
  avatarConfig: AvatarConfig;
  level: number;
  coins: number;
  createdAt: string;
}

export interface AvatarConfig {
  skinTone: string;
  eyes: string;
  hair: string;
  hairColor: string;
  outfit: string;
  accessory: string;
}

// ── Pet System ───────────────────────────────────────────────
export type PetState = 'idle' | 'walk' | 'eat' | 'sleep' | 'play' | 'social' | 'hide';

export interface PetPersonality {
  type: PersonalityId;
  traits: Record<string, number>;
}

export interface PetAvatarConfig {
  bodyShape: string;
  color: string;
  eyes: string;
  ears: string;
  tail: string;
  pattern: string;
  accessory: string;
}

export interface Pet {
  id: string;
  ownerId: string;
  name: string;
  species: string;
  breed: string;
  personality: PetPersonality;
  avatarConfig: PetAvatarConfig;
  isRealCertified: boolean;
  certDocUrl?: string;
  photos: string[];
  stats: PetStats;
  state: PetState;
  position: { x: number; y: number };
  createdAt: string;
}

export interface PetStats {
  hunger: number;   // 0-100
  mood: number;     // 0-100
  energy: number;   // 0-100
}

// ── Room ─────────────────────────────────────────────────────
export interface RoomItem {
  id: string;
  userId: string;
  itemType: string;
  itemId: string;
  positionX: number;
  positionY: number;
  itemConfig: Record<string, unknown>;
  purchasedAt: string;
}

export interface RoomState {
  wallpaper: string;
  floor: string;
  items: RoomItem[];
}

// ── Park & Social ────────────────────────────────────────────
export interface ParkSession {
  id: string;
  pets: ParkPet[];
  benchUsers: BenchUser[];
}

export interface ParkPet {
  petId: string;
  ownerId: string;
  position: { x: number; y: number };
  state: PetState;
}

export interface BenchUser {
  userId: string;
  nickname: string;
  avatarConfig: AvatarConfig;
  isChatting: boolean;
}

export interface ParkInteraction {
  id: string;
  petId: string;
  targetPetId: string;
  type: string;
  timestamp: string;
}

// ── Friends ──────────────────────────────────────────────────
export type FriendshipStatus = 'pending' | 'accepted' | 'declined';

export interface Friendship {
  id: string;
  userAId: string;
  userBId: string;
  status: FriendshipStatus;
  createdAt: string;
}

// ── Chat ─────────────────────────────────────────────────────
export type MessageType = 'text' | 'image' | 'sticker';

export interface ChatMessage {
  id: string;
  senderId: string;
  receiverId: string;
  content: string;
  type: MessageType;
  createdAt: string;
  readAt?: string;
}

// ── Boarding ─────────────────────────────────────────────────
export interface BoardingCert {
  id: string;
  userId: string;
  certType: 'id_card' | 'pet_license' | 'vet_record';
  certStatus: 'pending' | 'verified' | 'rejected';
  certData: Record<string, unknown>;
  verifiedAt?: string;
}

export type BoardingType = 'offer' | 'request';

export interface BoardingListing {
  id: string;
  userId: string;
  type: BoardingType;
  petInfo: {
    species: string;
    breed: string;
    age: number;
    size: string;
    temperament: string;
  };
  location: string;
  dateRange: { start: string; end: string };
  requirements: {
    hasExperience: boolean;
    hasYard: boolean;
    noOtherPets: boolean;
    canMedicate: boolean;
  };
  priceRange?: { min: number; max: number };
  status: 'active' | 'closed';
  createdAt: string;
}

export interface BoardingReview {
  id: string;
  listingId: string;
  reviewerId: string;
  revieweeId: string;
  rating: number; // 1-5
  comment: string;
  createdAt: string;
}

// ── Navigation ───────────────────────────────────────────────
export type RootStackParamList = {
  Onboarding: undefined;
  Auth: undefined;
  Main: undefined;
};

export type OnboardingStackParamList = {
  Welcome: undefined;
  HowToPlay: undefined;
  BoardingIntro: undefined;
  Register: undefined;
};

export type AuthStackParamList = {
  Login: undefined;
  Register: undefined;
  AvatarCreator: { seed?: number };
};

export type MainTabParamList = {
  HomeTab: undefined;
  ParkTab: undefined;
  BoardingTab: undefined;
  ProfileTab: undefined;
};

export type HomeStackParamList = {
  Room: undefined;
  PetCreator: undefined;
  PetDetail: { petId: string };
  PhotoAlbum: { petId: string };
  RoomDecor: undefined;
};

export type ParkStackParamList = {
  Park: undefined;
  BenchChat: { friendId: string };
  FriendHome: { friendId: string };
};

export type BoardingStackParamList = {
  BoardingHome: undefined;
  Certify: undefined;
  PostBoarding: { type: BoardingType };
  SearchBoarding: { type: BoardingType };
  Rating: { listingId: string; revieweeId: string };
};

export type ProfileStackParamList = {
  Profile: undefined;
  FriendsList: undefined;
  ChatList: undefined;
  Chat: { friendId: string; nickname: string };
};
