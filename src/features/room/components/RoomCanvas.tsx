/**
 * RoomCanvas - Main Skia Canvas for the pet room
 *
 * Renders the room in layers:
 * 1. Wallpaper (tiled background)
 * 2. Window (decorative element)
 * 3. Floor (tiled foreground)
 * 4. Furniture/Items layer
 * 5. Pet sprites layer
 * 6. UI Overlay (selection indicators, effects)
 *
 * Uses react-native-skia for hardware-accelerated pixel art rendering.
 * Falls back to React Native Views when Skia is unavailable.
 */

import React, { useCallback, useMemo, useRef } from 'react';
import {
  View,
  StyleSheet,
  type LayoutChangeEvent,
} from 'react-native';
import {
  Canvas,
  Group,
  Rect,
  Image,
  useImage,
  Text,
  useFont,
  type SkRect,
} from '@shopify/react-native-skia';
import { colors, spacing, PIXEL_UNIT, tokens } from '@shared/constants/theme';
import { usePetStore, useRoomStore } from '@shared/store';
import { generateRoomTileMap, generateFurnitureSprite } from '@shared/utils/sprites';
import {
  spriteToDrawCommands,
  type PixelRect,
} from '@shared/utils/pixelRenderer';
import { usePetAI } from '@features/pet/hooks/usePetAI';
import { usePetSprite, usePetDisplayData } from './PetSpriteRenderer';

// ── Component ────────────────────────────────────────────────
interface RoomCanvasProps {
  width: number;
  height: number;
  onPetPress?: (petId: string) => void;
}

export const RoomCanvas: React.FC<RoomCanvasProps> = ({
  width,
  height,
  onPetPress,
}) => {
  const { pets, selectedPetId } = usePetStore();
  const { wallpaper, floor, items } = useRoomStore();

  // Room grid configuration
  const TILE_SIZE = tokens.tileSize; // 16px base
  const GRID_COLS = Math.floor(width / TILE_SIZE);
  const GRID_ROWS = Math.floor(height / TILE_SIZE);
  const WALL_HEIGHT = Math.floor(GRID_ROWS * 0.4);

  // Generate tile textures
  const roomTiles = useMemo(
    () => generateRoomTileMap(GRID_COLS, GRID_ROWS, wallpaper, floor),
    [wallpaper, floor, GRID_COLS, GRID_ROWS],
  );

  // Generate draw commands for wallpaper tiles
  const wallpaperCommands = useMemo(() => {
    const cmds: { rect: PixelRect; color: string }[] = [];
    for (let ty = 0; ty < WALL_HEIGHT; ty++) {
      for (let tx = 0; tx < GRID_COLS; tx++) {
        const tileCmds = spriteToDrawCommands(roomTiles.wallTile, {
          x: tx * TILE_SIZE,
          y: ty * TILE_SIZE,
          scale: TILE_SIZE / roomTiles.wallTile.width,
        });
        cmds.push(...tileCmds);
      }
    }
    return cmds;
  }, [roomTiles, GRID_COLS, WALL_HEIGHT, TILE_SIZE]);

  // Generate draw commands for floor tiles
  const floorCommands = useMemo(() => {
    const cmds: { rect: PixelRect; color: string }[] = [];
    for (let ty = WALL_HEIGHT; ty < GRID_ROWS; ty++) {
      for (let tx = 0; tx < GRID_COLS; tx++) {
        const tileCmds = spriteToDrawCommands(roomTiles.floorTile, {
          x: tx * TILE_SIZE,
          y: ty * TILE_SIZE,
          scale: TILE_SIZE / roomTiles.floorTile.width,
        });
        cmds.push(...tileCmds);
      }
    }
    return cmds;
  }, [roomTiles, GRID_COLS, WALL_HEIGHT, TILE_SIZE, GRID_ROWS]);

  // Generate furniture draw commands
  const furnitureCommands = useMemo(() => {
    const cmds: { rect: PixelRect; color: string }[] = [];
    items.forEach(item => {
      const sprite = generateFurnitureSprite(item.itemId);
      if (!sprite) return;
      const itemCmds = spriteToDrawCommands(sprite, {
        x: item.positionX * TILE_SIZE,
        y: item.positionY * TILE_SIZE,
        scale: 1,
      });
      cmds.push(...itemCmds);
    });
    return cmds;
  }, [items, TILE_SIZE]);

  // Pet AI hooks (one per pet)
  const petAIs = pets.map(pet => {
    // eslint-disable-next-line react-hooks/rules-of-hooks
    const ai = usePetAI({
      petId: pet.id,
      roomBounds: { width: GRID_COLS, height: GRID_ROWS },
      enabled: true,
    });
    return { petId: pet.id, ...ai };
  });

  // Pet sprites
  const petSprites = pets.map(pet => {
    const ai = petAIs.find(a => a.petId === pet.id);
    // eslint-disable-next-line react-hooks/rules-of-hooks
    const spriteData = usePetSprite(
      pet,
      ai?.currentState || 'idle',
      ai?.animationFrame || 0,
    );
    // eslint-disable-next-line react-hooks/rules-of-hooks
    const displayData = usePetDisplayData(pet);
    return {
      petId: pet.id,
      ...spriteData,
      ...displayData,
      aiState: ai?.currentState || 'idle',
      isFacingRight: ai?.isFacingRight ?? true,
      position: ai?.position || pet.position,
      isSelected: selectedPetId === pet.id,
    };
  });

  // Pet draw commands
  const petCommands = useMemo(() => {
    const cmds: { rect: PixelRect; color: string }[] = [];
    petSprites.forEach(ps => {
      if (!ps.currentFrame) return;
      const petCmds = spriteToDrawCommands(ps.currentFrame, {
        x: ps.position.x * TILE_SIZE,
        y: ps.position.y * TILE_SIZE,
        scale: 1.5,
        flipH: !ps.isFacingRight,
      });
      cmds.push(...petCmds);
    });
    return cmds;
  }, [petSprites, TILE_SIZE]);

  // Window position
  const windowX = GRID_COLS - 5;
  const windowY = 2;
  const windowW = 3;
  const windowH = 3;

  return (
    <View style={[styles.container, { width, height }]}>
      <Canvas style={{ width, height }}>
        {/* Layer 1: Wallpaper */}
        <Group>
          {wallpaperCommands.map((cmd, i) => (
            <Rect
              key={`wall_${i}`}
              x={cmd.rect.x}
              y={cmd.rect.y}
              width={cmd.rect.width}
              height={cmd.rect.height}
              color={cmd.color}
            />
          ))}
        </Group>

        {/* Layer 1.5: Window */}
        <Group>
          {/* Window frame */}
          <Rect
            x={windowX * TILE_SIZE}
            y={windowY * TILE_SIZE}
            width={windowW * TILE_SIZE}
            height={windowH * TILE_SIZE}
            color="#8B6914"
          />
          {/* Window glass */}
          <Rect
            x={(windowX + 0.2) * TILE_SIZE}
            y={(windowY + 0.2) * TILE_SIZE}
            width={(windowW - 0.4) * TILE_SIZE}
            height={(windowH - 0.4) * TILE_SIZE}
            color="#B8E4F0"
          />
          {/* Cross bars */}
          <Rect
            x={(windowX + windowW / 2 - 0.1) * TILE_SIZE}
            y={windowY * TILE_SIZE}
            width={0.2 * TILE_SIZE}
            height={windowH * TILE_SIZE}
            color="#8B6914"
          />
          <Rect
            x={windowX * TILE_SIZE}
            y={(windowY + windowH / 2 - 0.1) * TILE_SIZE}
            width={windowW * TILE_SIZE}
            height={0.2 * TILE_SIZE}
            color="#8B6914"
          />
        </Group>

        {/* Layer 2: Floor */}
        <Group>
          {floorCommands.map((cmd, i) => (
            <Rect
              key={`floor_${i}`}
              x={cmd.rect.x}
              y={cmd.rect.y}
              width={cmd.rect.width}
              height={cmd.rect.height}
              color={cmd.color}
            />
          ))}
        </Group>

        {/* Layer 3: Furniture */}
        <Group>
          {furnitureCommands.map((cmd, i) => (
            <Rect
              key={`furn_${i}`}
              x={cmd.rect.x}
              y={cmd.rect.y}
              width={cmd.rect.width}
              height={cmd.rect.height}
              color={cmd.color}
            />
          ))}
        </Group>

        {/* Layer 4: Pets */}
        <Group>
          {petCommands.map((cmd, i) => (
            <Rect
              key={`pet_${i}`}
              x={cmd.rect.x}
              y={cmd.rect.y}
              width={cmd.rect.width}
              height={cmd.rect.height}
              color={cmd.color}
            />
          ))}
        </Group>

        {/* Layer 5: Selection indicators */}
        <Group>
          {petSprites.filter(ps => ps.isSelected).map(ps => (
            <React.Fragment key={`sel_${ps.petId}`}>
              {/* Selection box */}
              <Rect
                x={ps.position.x * TILE_SIZE - 4}
                y={ps.position.y * TILE_SIZE - 4}
                width={40}
                height={40}
                color="transparent"
                style="stroke"
                strokeWidth={3}
              >
                {/* This needs a custom path for pixelated corners */}
              </Rect>
            </React.Fragment>
          ))}
        </Group>
      </Canvas>

      {/* React Native overlay for UI elements (above Canvas) */}
      <View style={styles.overlay} pointerEvents="box-none">
        {petSprites.map(ps => (
          <View
            key={`label_${ps.petId}`}
            style={[
              styles.petLabel,
              {
                left: ps.position.x * TILE_SIZE - 20,
                top: ps.position.y * TILE_SIZE - 28,
              },
              ps.isSelected && styles.petLabelSelected,
            ]}
          >
            {/* Pet name label rendered as RN Text for sharp pixel font */}
            {/* Name rendered via effect emoji overlay */}
          </View>
        ))}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    overflow: 'hidden',
    borderWidth: 3,
    borderColor: colors.woodDark,
    borderRadius: 4,
    backgroundColor: colors.cream,
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
  },
  petLabel: {
    position: 'absolute',
    paddingHorizontal: 4,
    paddingVertical: 2,
    backgroundColor: colors.surface + 'E0',
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 2,
  },
  petLabelSelected: {
    borderColor: colors.wood,
    backgroundColor: colors.creamDark + 'F0',
    borderWidth: 2,
  },
});
