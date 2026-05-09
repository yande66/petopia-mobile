import type { PersonalityId } from '@shared/constants/theme';
export type { PersonalityId };

// ── Sprite Engine Constants ────────────────────────────────────
export const SPRITE_SIZE = 32;         // Base pet sprite pixel dimensions
export const DISPLAY_SIZE_ROOM = 72;   // Room display size (dp)
export const DISPLAY_SIZE_PARK = 48;   // Park display size (dp)

// ── Species Dimensions ──────────────────────────────────────────
export interface SpeciesDimensions {
  width: number;        // Sprite width in pixels
  height: number;       // Sprite height in pixels
  headSize: number;     // Head diameter in pixels
  bodyWidth: number;    // Body width in pixels
  bodyHeight: number;   // Body height in pixels
  legLength: number;    // Leg length in pixels
  tailLength: number;   // Tail length in pixels
  earSize: number;      // Ear size in pixels
}

export const SPECIES_DIMENSIONS: Record<string, SpeciesDimensions> = {
  cat:     { width: 32, height: 28, headSize: 10, bodyWidth: 14, bodyHeight: 12, legLength: 6, tailLength: 10, earSize: 5 },
  dog:     { width: 38, height: 30, headSize: 11, bodyWidth: 18, bodyHeight: 14, legLength: 7, tailLength: 8, earSize: 6 },
  rabbit:  { width: 28, height: 32, headSize: 8,  bodyWidth: 14, bodyHeight: 10, legLength: 8, tailLength: 4, earSize: 10 },
  hamster: { width: 24, height: 20, headSize: 8,  bodyWidth: 12, bodyHeight: 8,  legLength: 3, tailLength: 2, earSize: 3 },
  bird:    { width: 28, height: 26, headSize: 6,  bodyWidth: 10, bodyHeight: 10, legLength: 5, tailLength: 6, earSize: 0 },
  turtle:  { width: 30, height: 22, headSize: 6,  bodyWidth: 16, bodyHeight: 10, legLength: 4, tailLength: 3, earSize: 0 },
  fish:    { width: 32, height: 18, headSize: 5,  bodyWidth: 20, bodyHeight: 8,  legLength: 0, tailLength: 6, earSize: 0 },
};

// ── Animation System ───────────────────────────────────────────
export interface FrameTransform {
  bodyDY: number;       // Body vertical offset
  headDY: number;       // Head vertical offset
  legOffset: number;    // Leg alternation (-2 ~ +2)
  tailSwing: number;    // Tail swing (-3 ~ +3)
  earTwitch: number;    // Ear twitch (-2 ~ +2)
  eyes: 'open' | 'half' | 'closed';
  bounceX: number;      // Horizontal bounce
  squashY: number;      // Body squash/stretch (0.8 ~ 1.2)
  // Enhanced limb animation (V2)
  frontLegLeftDY?: number;
  frontLegRightDY?: number;
  backLegLeftDY?: number;
  backLegRightDY?: number;
  tailBend?: number;
  earFold?: number;
}

export interface AnimationSpec {
  frames: number;
  frameDuration: number;
  loop: boolean;
  transforms: FrameTransform[];
}

export interface SpeciesAnimationSet {
  idle: AnimationSpec;
  walk: AnimationSpec;
  sit: AnimationSpec;
  sleep: AnimationSpec;
  eat: AnimationSpec;
  play: AnimationSpec;
  happy: AnimationSpec;
}

// ── AI Environment ─────────────────────────────────────────────
export interface EnvironmentObject {
  id: string;
  type: 'food_bowl' | 'bed' | 'toy' | 'sofa' | 'tree' | 'flower' | 'pond' | 'bench' | 'butterfly';
  position: { x: number; y: number };
  interactionRadius: number;
}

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
export type PetState = 'idle' | 'walk' | 'eat' | 'sleep' | 'play' | 'social' | 'hide' | 'interact' | 'happy';

export type AIState = PetState | 'hide';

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
