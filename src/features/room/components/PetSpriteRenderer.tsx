/**
 * PetSpriteRenderer - Renders a pet as pixel art on Skia canvas
 * Handles animation frame selection, facing direction, and state-based effects
 */

import React, { useMemo } from 'react';
import type { Pet, AIState } from '@shared/types';
import type { PixelSprite } from '@shared/utils/pixelRenderer';
import { generatePetSprite, generatePetAnimations } from '@shared/utils/sprites';
import { PIXEL_UNIT, PERSONALITY_TYPES } from '@shared/constants/theme';

interface PetSpriteRendererProps {
  pet: Pet;
  aiState: AIState;
  animationFrame: number;
  isFacingRight: boolean;
  position: { x: number; y: number };
  scale?: number;
  selected?: boolean;
}

// ── Emoji fallback (used when Skia is not available) ─────────
const SPECIES_EMOJI: Record<string, string> = {
  dog: '犬', cat: '猫', rabbit: '兔', hamster: '鼠',
  bird: '鸟', turtle: '龟', fish: '鱼',
};

const STATE_EMOJI_EFFECTS: Partial<Record<AIState, string>> = {
  sleep: '眠',
  eat: '食',
  play: '球',
  happy: '乐',
};

/**
 * Returns the current sprite frame for a pet based on its AI state
 */
export function usePetSprite(
  pet: Pet,
  aiState: AIState,
  animationFrame: number,
): {
  sprite: PixelSprite | null;
  animations: ReturnType<typeof generatePetAnimations> | null;
  currentFrame: PixelSprite | null;
  emoji: string;
  effectEmoji: string | null;
} {
  const sprite = useMemo(
    () => generatePetSprite(pet.species, pet.avatarConfig),
    [pet.species, pet.avatarConfig],
  );

  const animations = useMemo(
    () => generatePetAnimations(sprite, pet.species),
    [sprite, pet.species],
  );

  const currentFrame = useMemo(() => {
    if (!animations) return null;
    const frames = animations[aiState as keyof typeof animations];
    if (!frames || frames.length === 0) return sprite;
    return frames[animationFrame % frames.length];
  }, [animations, aiState, animationFrame, sprite]);

  return {
    sprite,
    animations,
    currentFrame,
    emoji: SPECIES_EMOJI[pet.species] || '・',
    effectEmoji: STATE_EMOJI_EFFECTS[aiState] || null,
  };
}

/**
 * Pet info display data
 */
export function usePetDisplayData(pet: Pet) {
  const personality = PERSONALITY_TYPES.find(p => p.id === pet.personality.type);

  return {
    name: pet.name,
    speciesEmoji: SPECIES_EMOJI[pet.species] || '・',
    personalityEmoji: personality?.emoji || '心',
    personalityLabel: personality?.label || '未知',
    hungerPercent: Math.round(pet.stats.hunger),
    moodPercent: Math.round(pet.stats.mood),
    energyPercent: Math.round(pet.stats.energy),
    hungerColor: pet.stats.hunger < 30 ? '#E07060' : pet.stats.hunger < 60 ? '#F0C040' : '#7EC850',
    moodColor: pet.stats.mood < 30 ? '#E07060' : pet.stats.mood < 60 ? '#F0C040' : '#FF6B8A',
    energyColor: pet.stats.energy < 30 ? '#E07060' : pet.stats.energy < 60 ? '#F0C040' : '#87CEEB',
  };
}
