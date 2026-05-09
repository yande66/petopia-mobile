# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

PETOPIA is a pixel-art mobile app (React Native + Expo SDK 52) combining virtual pet raising with real-world pet boarding. It uses TypeScript strict mode throughout. All user-facing text is Chinese (Simplified).

## Development Commands

```bash
npm install          # Install dependencies
npm start            # Start Expo dev server (Metro bundler)
npm run android      # Launch on Android emulator
npm run ios          # Launch on iOS simulator
npm run typecheck    # TypeScript type checking (tsc --noEmit)
npm run lint         # ESLint check (if configured)
```

**Important:** Node.js is NOT on the default PATH. Prepend this before any npm/npx command:
```bash
export PATH="$HOME/nodejs/node-v20.18.0-win-x64:$PATH"
```

The app uses Expo Go for device testing (SDK 52). No native build is required during development. Kill stale servers with `npx kill-port 8081` before restarting.

## Critical Rules

### NO Emoji — EVER

Do not use Unicode emoji (U+1F300–U+1F9FF, U+2600–U+27BF, etc.) in any source file. Replace emoji with:
- **Single Chinese characters** for text labels (抚 not ✋, 食 not 🍖, 心 not ❤️)
- **PixelIcon sprites** for graphical icons (5×5 or 8×8 pixel grids rendered as RN Views)
- **PixelDivider** ornaments for decorative separators

### Pixel-Art Visual Principles

- **4px base unit** (`PIXEL_UNIT`) — all spacing, sizing, and icon grids must be multiples
- **No antialiasing** — sharp pixel-offset shadows only, never blur shadows
- **Solid 2px borders** on interactive elements with `radii.pixel` (2px) or `radii.md` (8px)
- **Pressed state = remove shadow + shift content down-right** (tactile pixel button feel)
- **Small cohesive palette** — all colors from `theme.ts`, never ad-hoc hex values
- **All UI must use shared pixel components** — never raw RN Text/Button/TextInput

### Performance: DO NOT tile PixelSpriteView

`PixelSpriteView` renders **each pixel as an individual RN View**. A 16×16 sprite ≈ 200 Views. Tiling this across a 320×240 room creates 40,000+ Views — guaranteed crash.

- **Never use `PixelBackground`** for tiled textures (this is why it was removed from RoomScreen/ParkScreen)
- Use `backgroundColor` on plain Views for large area fills
- Reserve `PixelSpriteView` for single decorations (window, furniture, pet sprites, curtains, etc.)
- Single large decorations (baseboard at 128dp) are fine — it's one instance, not one per tile

## Architecture

### Path Aliases

Defined in both `tsconfig.json` (type checking) and `babel.config.js` (runtime). Must stay in sync.

| Alias | Maps to |
|-------|---------|
| `@/` | `src/` |
| `@shared/` | `src/shared/` |
| `@features/` | `src/features/` |
| `@navigation/` | `src/navigation/` |
| `@assets/` | `assets/` |

### Layer Organization

**`src/shared/`** — Everything shared across features:
- `components/` — 11 pixel-art UI primitives: PixelText, PixelButton, PixelCard, PixelInput, PixelBadge, PixelModal, PixelIcon, PixelDivider, **PixelSpriteView**, PixelShadow, PixelBackground
- `constants/theme.ts` — Master design tokens: colors, typography, spacing, radii, shadows. Also exports PERSONALITY_TYPES, PET_SPECIES, ROOM_ITEMS, INTERACTION_TYPES.
- `types/index.ts` — All TS interfaces + navigation param lists. Re-exports `PersonalityId` and `AIState` (extends `PetState` with `'interact'` and `'happy'`).
- `store/` — Zustand 5 stores: `authStore`, `petStore` (max 3), `roomStore` (wallpaper/floor/items)
- `utils/pixel.ts` — Math helpers (snapToGrid, seededRandom, clamp, lerp)
- `utils/pixelRenderer.ts` — Core pixel engine: `PixelSprite` type, draw ops (pixel/rect/line/circle), Floyd-Steinberg dithering, organic texture, depth shading, edge highlighting, sprite transforms
- `utils/sprites.ts` — Procedural sprite generation: 6 species (32×32 + 48×48), furniture, wall/floor tiles, lighting effects, room decorations (window/curtains/baseboard/rug/picture frame), avatar sprites, animation frames. Includes LRU sprite cache (max 200 entries).
- `utils/supabase.ts` — Supabase client stub (needs env vars)
- `hooks/useAuth.ts` — Auth hook wrapping authStore

**`src/features/`** — Feature modules, each with `screens/` and optional `components/`, `hooks/`, `store/`:
- `onboarding/` — 4-page pager
- `auth/` — AvatarCreatorScreen
- `room/` — RoomScreen (main gameplay), RoomDecorScreen
- `pet/` — PetCreatorScreen (4-step wizard), PetDetailScreen; hooks: usePetAI (FSM, 9 states × 6 personalities)
- `park/` — ParkScreen, BenchChatScreen, FriendHomeScreen
- `boarding/` — BoardingHomeScreen, CertifyScreen, PostBoardingScreen, SearchBoardingScreen, RatingScreen
- `chat/` — ChatScreen, ChatListScreen
- `profile/` — ProfileScreen, FriendsListScreen

**`src/navigation/`** — React Navigation 7:
- `RootNavigator.tsx` — Phase routing: onboarding → avatar → main (irreversible)
- `MainTabNavigator.tsx` — 4 tabs (Home/Park/Boarding/Profile) using PixelIcon sprites
- Each tab has its own Stack navigator

### Component Type Variants

Each component has a restricted set of variant strings. Adding new variants requires updating both the type union AND the config record:

| Component | Allowed Variants |
|-----------|-----------------|
| PixelText | `h1`, `h2`, `h3`, `body`, `caption`, `label`, `pixel`, `md`, `lg`, `xs`, `display` |
| PixelBadge | `default`, `success`, `warning`, `error`, `info`, `heart`, `neutral` |
| PixelCard | `default`, `elevated`, `inset`, `outlined`, `flat` |
| PixelButton | `primary`, `secondary`, `outline`, `ghost`, `heart`, `terracotta` |
| PixelButton size | `sm`, `md`, `lg`, `xl` |
| PixelDivider | `line`, `double`, `diamond`, `corner` |

### PixelSpriteView — the pixel art renderer

Renders a `PixelSprite` as colored RN Views, one View per pixel. Used for all sprite display (pets, furniture, decorations, lighting).

```tsx
interface PixelSpriteViewProps {
  sprite: PixelSprite;
  size: number;        // Display size in dp (square)
  flipX?: boolean;     // Horizontal mirror
}
```

Performance: a 48×48 sprite creates ~1,200 Views. Use sparingly — one instance for pets, one per decoration, never tiled.

### Pixel Sprite Engine (`pixelRenderer.ts`)

Key draw operations (all operate on `PixelSprite`, return new sprite):
- `drawPixel`, `drawRect`, `drawCircle`, `drawLine` — basic shapes
- `drawFloydDither(sprite, rx, ry, rw, rh, colorA, colorB, threshold)` — Floyd-Steinberg error-diffusion dithering for smooth transitions
- `drawOrganicTexture(sprite, rx, ry, rw, rh, baseColor, varColor, density, seed)` — 3-octave sinusoidal noise for fabric/wood/ground
- `applyDepthShading(sprite, rx, ry, rw, rh, shadowColor, falloff)` — top-to-bottom darkening for 3D volume
- `applyEdgeHighlight(sprite, rx, ry, rw, rh, highlightColor, lightFrom, intensity)` — edge detection for rim lighting
- `flipSpriteH`, `scaleSprite` — sprite transforms

The 14-color pet palette: `0=transparent, 1=body, 2=bodyDark, 3=bodyLight, 4=eyeDark, 5=eyeWhite, 6=nose, 7=innerEar, 8=belly, 9=pattern, 10=highlight, 11=shadow, 12=outline, 13=specular`

### Sprite Caching

`generatePetSprite` and `generatePetSprite48` use a `Map<string, PixelSprite>` LRU cache (max 200 entries). Cache key format: `"species|color|pattern|bodyShape|eyes|ears|tail|accessory"`. Always use the cache-aware functions rather than generating sprites inline.

### Store Architecture

**Shared stores** (`src/shared/store/`):
- `authStore` — user profile, session state, auth actions
- `petStore` — owned pets CRUD, max 3 enforced
- `roomStore` — wallpaper, floor, placed furniture items

**Feature-scoped stores** (not exported from shared barrel):
- `parkStore` — park session, bench users, events log, invite state machine
- `friendStore` — friend list, pending/sent requests, online status
- `boardingStore` — certStatus, listings[], myListings[], activeFilter, reviews{}

### Navigation Screen Typing

Screens with custom Props interfaces (e.g., `FC<ChatScreenProps>`) must use `as any` casts in Stack navigator `component` props:
```tsx
<Stack.Screen name="Chat" component={ChatScreen as any} />
```
React Navigation 7's `ScreenComponentType` expects `NativeStackScreenProps<ParamList, RouteName>`, not custom props.

### PetCreatorScreen Architecture

The 4-step wizard uses `step` state (0–3) + `renderStep()` switch. **Navigation buttons must be OUTSIDE the ScrollView** and positioned absolutely — having them inside the ScrollView caused a persistent bug where the "下一步" button was untappable. Use native `TouchableOpacity` (not `PixelButton`) for the bottom nav bar, with `zIndex: 100, elevation: 10`.

### Key Constraints

- Max 3 pets per room
- Room grid: TILE_SIZE (16px) × GRID_COLS/ROWS
- All user-facing text is Chinese (Simplified)
- Font: "Zpix" (最像素) — loaded via expo-font, 7.1MB TTF
- No emoji anywhere in source code
- Most features mock-driven; Supabase is stubbed
- No test suite exists yet
- RoomScreen showcase mode: 48×48 sprites at 84dp for ≤2 pets, 32×32 at 56dp for 3 pets
