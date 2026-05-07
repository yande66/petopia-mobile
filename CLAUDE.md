# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

PETOPIA is a pixel-art mobile app (React Native + Expo SDK 52) combining virtual pet raising with real-world pet boarding. It uses TypeScript strict mode throughout.

## Development Commands

```bash
npm install          # Install dependencies (Node.js required)
npm start            # Start Expo dev server
npm run android      # Launch on Android emulator
npm run ios          # Launch on iOS simulator
npm run lint         # ESLint check
npm run typecheck    # TypeScript type checking (tsc --noEmit)
```

The app uses Expo Go for device testing. No native build is required during development.

## Architecture

### Path Aliases (tsconfig paths + babel module-resolver)

| Alias | Maps to |
|-------|---------|
| `@/` | `src/` |
| `@shared/` | `src/shared/` |
| `@features/` | `src/features/` |
| `@navigation/` | `src/navigation/` |
| `@assets/` | `assets/` |

### Layer Organization

**`src/shared/`** — Everything used by multiple features:
- `components/` — 6 pixel-art UI primitives (PixelText, PixelButton, PixelCard, PixelInput, PixelBadge, PixelModal). All compositions must use these, never raw RN Text/Button.
- `constants/theme.ts` — Single source of truth: colors, typography, spacing (4px base grid), radii, shadows, design tokens. Also exports game data constants (PERSONALITY_TYPES, PET_SPECIES, ROOM_ITEMS, INTERACTION_TYPES).
- `types/index.ts` — All TypeScript interfaces: User, Pet, Room, Park, Chat, Boarding, and Navigation param lists.
- `store/` — Zustand 5 stores: `authStore` (user/auth state), `petStore` (pets, max 3), `roomStore` (wallpaper/floor/items). No persistence layer wired yet (MMKV planned).
- `utils/pixel.ts` — Math: snapToGrid, seededRandom (mulberry32), lerp, clamp, stat decay.
- `utils/pixelRenderer.ts` — Core pixel engine: PixelSprite data structure, sprite ops (drawPixel/drawRect/drawCircle), spriteToDrawCommands for Skia, tile map rendering.
- `utils/sprites.ts` — Procedural sprite generation: 6 animal species, 7 furniture types, wall/floor tiles, animation frame sets. Uses FUR_PALETTES for color variants.
- `utils/supabase.ts` — Supabase client (requires `EXPO_PUBLIC_SUPABASE_URL` and `EXPO_PUBLIC_SUPABASE_ANON_KEY` env vars).
- `hooks/useAuth.ts` — Auth hook wrapping authStore + Supabase signIn/signUp/signOut.

**`src/features/`** — Feature modules, each with `screens/`, optional `components/`, `hooks/`, `store/`:
- `onboarding/` — 4-page pager (Welcome → HowToPlay → BoardingIntro → Register/Login)
- `auth/` — AvatarCreatorScreen (5-category face customization: skin/eyes/hair/outfit/accessory + 4 presets + random seed)
- `room/` — RoomScreen (Skia canvas + pet sprites + AI + gestures), RoomDecorScreen (wall/floor/furniture shop), PetAnimationCanvas (Skia pet renderer)
- `pet/` — PetCreatorScreen (4-step wizard), PetDetailScreen (stats + interactions), PhotoAlbumScreen; usePetAI hook (250-line behavioral state machine)
- `park/` — ParkScreen (multiplayer park scene), BenchChatScreen (chat on bench), FriendHomeScreen
- `boarding/` — BoardingHomeScreen, CertifyScreen, PostBoardingScreen, SearchBoardingScreen, RatingScreen
- `chat/` — ChatScreen, ChatListScreen
- `profile/` — ProfileScreen, FriendsListScreen

**`src/navigation/`** — React Navigation 7 native-stack + bottom-tabs:
- `RootNavigator.tsx` — Phase-based routing: onboarding → avatar creation → main app (no going back)
- `MainTabNavigator.tsx` — 4 tabs: HomeTab, ParkTab, BoardingTab, ProfileTab
- Each tab has its own Stack navigator (HomeStack, ParkStack, BoardingStack, ProfileStack)

### Pixel Art Rendering

All visual design follows a **4px base unit** (`PIXEL_UNIT`). No antialiasing, no blur shadows — only sharp pixel-offset shadows. Colors use the palette in `theme.ts` (warm pastoral tones: creams, wood browns, grass greens, sky blues).

Two rendering paths exist in `features/room/`:
1. **Skia path** — `RoomCanvas.tsx` + `PetAnimationCanvas.tsx` render procedural `PixelSprite` objects via `@shopify/react-native-skia` `Rect` draw commands at 60fps.
2. **RN View fallback** — `RoomScreen.tsx` renders pets as emoji Views with reanimated spring animations. Used when Skia is unavailable or for simpler scenes.

Sprites are generated procedurally at runtime — there are no bundled sprite sheet PNGs. The `generatePetSprite()` function builds a 16×16 or 24×24 pixel grid with species-specific shapes, then applies avatar config (color/pattern/ears/accessory). Animation is achieved by swapping pixel rows/columns per frame.

### Pet AI Behavior System (`usePetAI`)

Personality-driven finite state machine with 7 states: idle, walk, eat, sleep, play, interact, hide. Each of the 6 personality types modifies transition weights (e.g., "lively" adds +play/-idle bias). Stats (hunger/mood/energy) also influence transitions — hunger < 30 forces eat priority, energy < 20 forces sleep. Runs at 60fps via setInterval. Stat decay applies continuously (hunger -0.1/min, mood -0.05/min, energy variable depending on sleep state).

### Data Flow

- Local state: Zustand stores (no persistence wired)
- Remote state: Supabase (Postgres + Auth + Storage + Realtime)
- Database schema: `supabase-schema.sql` (9 tables with Row-Level Security, auto-profile trigger, realtime for messages)
- Realtime chat: Supabase Realtime subscriptions on `messages` table

### Key Constraints

- Max 3 pets per room (enforced in petStore and DB CHECK constraint)
- Room is a grid: TILE_SIZE (16px) × GRID_COLS/ROWS
- All user-facing text is Chinese (Simplified)
- Font: "Zpix" (最像素) — pixel Chinese font, must be loaded via expo-font
- The project was scaffolded without Node.js; `npm install` has never been run. Dependencies are declared in package.json but not downloaded.
