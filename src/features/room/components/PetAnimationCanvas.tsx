/**
 * PetAnimationCanvas - Dedicated Skia canvas for rendering pet animations
 *
 * Renders a single pet with full pixel-art sprite animation:
 * - Draws the procedural pixel sprite frame by frame
 * - Handles facing direction (flip)
 * - Applies state-based effects (sleep Zzz, happy sparkles)
 * - Selection indicator
 *
 * This is the production-quality Skia renderer that replaces
 * the emoji-based fallback when @shopify/react-native-skia is available.
 */

import React, { useMemo } from 'react';
import { View, StyleSheet } from 'react-native';
import { Canvas, Group, Rect, Circle } from '@shopify/react-native-skia';
import {
  generatePetSprite,
  generatePetAnimations,
} from '@shared/utils/sprites';
import {
  spriteToDrawCommands,
  scaleSprite,
  type PixelSprite,
} from '@shared/utils/pixelRenderer';
import { PIXEL_UNIT, tokens } from '@shared/constants/theme';
import type { Pet, AIState } from '@shared/types';

interface PetAnimationCanvasProps {
  pet: Pet;
  aiState: AIState;
  animationFrame: number;
  isFacingRight: boolean;
  position: { x: number; y: number };
  scale?: number;
  selected?: boolean;
  canvasWidth?: number;
  canvasHeight?: number;
}

export const PetAnimationCanvas: React.FC<PetAnimationCanvasProps> = ({
  pet,
  aiState,
  animationFrame,
  isFacingRight,
  position,
  scale = 1,
  selected = false,
  canvasWidth = 64,
  canvasHeight = 64,
}) => {
  // Generate pet sprite
  const baseSprite = useMemo(
    () => generatePetSprite(pet.species, pet.avatarConfig),
    [pet.species, pet.avatarConfig],
  );

  // Generate animations
  const animations = useMemo(
    () => generatePetAnimations(baseSprite, pet.species),
    [baseSprite, pet.species],
  );

  // Get current animation frame
  const currentSprite = useMemo(() => {
    const frames = animations[aiState as keyof typeof animations];
    if (!frames || frames.length === 0) return baseSprite;
    const frameIndex = animationFrame % frames.length;
    return frames[frameIndex];
  }, [animations, aiState, animationFrame, baseSprite]);

  // Scale up for screen rendering
  const renderedSprite = useMemo(
    () => scaleSprite(currentSprite, Math.max(2, Math.round(scale * 3))),
    [currentSprite, scale],
  );

  // Generate draw commands
  const drawCommands = useMemo(
    () =>
      spriteToDrawCommands(renderedSprite, {
        x: canvasWidth / 2 - (renderedSprite.width * PIXEL_UNIT) / 2,
        y: canvasHeight / 2 - (renderedSprite.height * PIXEL_UNIT) / 2,
        scale: 1,
        flipH: !isFacingRight,
      }),
    [renderedSprite, canvasWidth, canvasHeight, isFacingRight],
  );

  // Effect overlays
  const effects = useMemo(() => {
    const efx: { type: 'sleep' | 'sparkle' | 'heart'; x: number; y: number }[] = [];

    if (aiState === 'sleep') {
      efx.push(
        { type: 'sleep', x: canvasWidth - 16, y: 4 },
        { type: 'sleep', x: canvasWidth - 10, y: 12 },
      );
    }
    if (aiState === 'happy' || aiState === 'play') {
      efx.push(
        { type: 'sparkle', x: 8, y: 2 },
        { type: 'sparkle', x: canvasWidth - 12, y: 6 },
      );
    }

    return efx;
  }, [aiState, canvasWidth]);

  return (
    <View style={[styles.container, { width: canvasWidth, height: canvasHeight }]}>
      <Canvas style={{ width: canvasWidth, height: canvasHeight }}>
        {/* Shadow */}
        <Rect
          x={canvasWidth / 2 - renderedSprite.width * PIXEL_UNIT / 2 + 4}
          y={canvasHeight / 2 - renderedSprite.height * PIXEL_UNIT / 2 + renderedSprite.height * PIXEL_UNIT - 2}
          width={renderedSprite.width * PIXEL_UNIT * 0.7}
          height={4}
          color="rgba(0,0,0,0.15)"
        />

        {/* Pet sprite pixels */}
        <Group>
          {drawCommands.map((cmd, i) => (
            <Rect
              key={`px_${i}`}
              x={cmd.rect.x}
              y={cmd.rect.y}
              width={cmd.rect.width}
              height={cmd.rect.height}
              color={cmd.color}
            />
          ))}
        </Group>

        {/* Selection outline */}
        {selected && (
          <Group>
            {/* Top-left corner */}
            <Rect x={2} y={2} width={6} height={2} color="#C4956A" />
            <Rect x={2} y={2} width={2} height={6} color="#C4956A" />
            {/* Top-right corner */}
            <Rect x={canvasWidth - 8} y={2} width={6} height={2} color="#C4956A" />
            <Rect x={canvasWidth - 4} y={2} width={2} height={6} color="#C4956A" />
            {/* Bottom-left corner */}
            <Rect x={2} y={canvasHeight - 4} width={6} height={2} color="#C4956A" />
            <Rect x={2} y={canvasHeight - 8} width={2} height={6} color="#C4956A" />
            {/* Bottom-right corner */}
            <Rect x={canvasWidth - 8} y={canvasHeight - 4} width={6} height={2} color="#C4956A" />
            <Rect x={canvasWidth - 4} y={canvasHeight - 8} width={2} height={6} color="#C4956A" />
          </Group>
        )}

        {/* Effects */}
        <Group>
          {effects.map((efx, i) => {
            if (efx.type === 'sleep') {
              return (
                <Rect
                  key={`efx_${i}`}
                  x={efx.x}
                  y={efx.y}
                  width={8}
                  height={8}
                  color="#A0D0F0"
                />
              );
            }
            if (efx.type === 'sparkle') {
              return (
                <Rect
                  key={`efx_${i}`}
                  x={efx.x}
                  y={efx.y}
                  width={4}
                  height={4}
                  color="#FFE040"
                />
              );
            }
            return null;
          })}
        </Group>
      </Canvas>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    overflow: 'hidden',
  },
});
