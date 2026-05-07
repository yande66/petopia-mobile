/**
 * Pet AI Behavior System
 *
 * Personality-driven state machine controlling autonomous pet behavior.
 * Each personality trait biases state transition probabilities.
 *
 * State machine:
 *   IDLE ←→ WALK ←→ INTERACT ←→ EAT ←→ SLEEP ←→ PLAY
 *
 * Personality trait modifiers (from PERSONALITY_TYPES):
 *   lively:  +play, -idle    → more likely to play
 *   gentle:  +social, -play  → more social interactions
 *   lazy:    +sleep, -play   → sleeps more, plays less
 *   curious: +explore, -idle → walks around more
 *   glutton: +eat, -explore  → eats more frequently
 *   timid:   -social, +hide  → avoids interactions, hides more
 */

import { useCallback, useEffect, useRef, useState } from 'react';
import { usePetStore } from '@shared/store';
import { PERSONALITY_TYPES } from '@shared/constants/theme';
import { clamp, seededRandom } from '@shared/utils/pixel';
import type { Pet, PetState } from '@shared/types';

// ── Types ────────────────────────────────────────────────────
export type AIState = PetState | 'hide';

interface AIBehavior {
  currentState: AIState;
  targetState: AIState;
  stateTimer: number;
  animationFrame: number;
  position: { x: number; y: number };
  velocity: { x: number; y: number };
}

interface UsePetAIOptions {
  petId: string;
  roomBounds: { width: number; height: number };
  enabled?: boolean;
}

// ── State Transition Weights ─────────────────────────────────
interface StateWeights {
  idle: number;
  walk: number;
  interact: number;
  eat: number;
  sleep: number;
  play: number;
  hide: number;
}

const BASE_WEIGHTS: Record<AIState, StateWeights> = {
  idle:  { idle: 60, walk: 20, interact: 5, eat: 8,  sleep: 5,  play: 2,  hide: 0 },
  walk:  { idle: 30, walk: 20, interact: 15, eat: 15, sleep: 5,  play: 15, hide: 0 },
  interact: { idle: 40, walk: 10, interact: 20, eat: 10, sleep: 5, play: 15, hide: 0 },
  eat:   { idle: 35, walk: 15, interact: 10, eat: 15, sleep: 15, play: 10, hide: 0 },
  sleep: { idle: 50, walk: 10, interact: 5,  eat: 15, sleep: 10, play: 10, hide: 0 },
  play:  { idle: 30, walk: 15, interact: 10, eat: 10, sleep: 10, play: 25, hide: 0 },
  hide:  { idle: 30, walk: 0,  interact: 0,  eat: 30, sleep: 30, play: 0,  hide: 10 },
};

// State durations in ms (min, max)
const STATE_DURATIONS: Record<AIState, [number, number]> = {
  idle:  [2000, 8000],
  walk:  [1500, 5000],
  interact: [2000, 6000],
  eat:   [3000, 10000],
  sleep: [5000, 30000],
  play:  [2000, 8000],
  hide:  [3000, 15000],
};

// ── Hook ─────────────────────────────────────────────────────
export function usePetAI({ petId, roomBounds, enabled = true }: UsePetAIOptions) {
  const pet = usePetStore(s => s.pets.find(p => p.id === petId));
  const updatePet = usePetStore(s => s.updatePet);
  const updatePetStats = usePetStore(s => s.updatePetStats);

  const [behavior, setBehavior] = useState<AIBehavior>({
    currentState: 'idle',
    targetState: 'idle',
    stateTimer: 0,
    animationFrame: 0,
    position: pet?.position || { x: roomBounds.width / 2, y: roomBounds.height / 2 },
    velocity: { x: 0, y: 0 },
  });

  const rngRef = useRef(seededRandom(Date.now()));
  const lastUpdateRef = useRef(Date.now());
  const animationTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // ── Apply personality modifiers to weights ──────────────────
  const getModifiedWeights = useCallback((currentState: AIState): StateWeights => {
    if (!pet) return BASE_WEIGHTS[currentState];

    const base = { ...BASE_WEIGHTS[currentState] };
    const traits = pet.personality.traits || {};

    // Apply trait modifiers
    if (traits.play) {
      base.play = Math.max(0, base.play + traits.play * 15);
      base.idle = Math.max(0, base.idle - traits.play * 5);
    }
    if (traits.social) {
      base.interact = Math.max(0, base.interact + traits.social * 15);
      base.hide = Math.max(0, base.hide - traits.social * 10);
    }
    if (traits.sleep) {
      base.sleep = Math.max(0, base.sleep + traits.sleep * 15);
      base.play = Math.max(0, base.play - traits.sleep * 8);
    }
    if (traits.explore) {
      base.walk = Math.max(0, base.walk + traits.explore * 15);
      base.idle = Math.max(0, base.idle - traits.explore * 8);
    }
    if (traits.eat) {
      base.eat = Math.max(0, base.eat + traits.eat * 15);
      base.walk = Math.max(0, base.walk - traits.eat * 5);
    }
    if (traits.hide) {
      base.hide = Math.max(0, base.hide + traits.hide * 15);
      base.interact = Math.max(0, base.interact - traits.hide * 10);
    }

    // Stat-driven modifications
    if (pet.stats.hunger < 30) {
      base.eat += 30;
      base.play = Math.max(0, base.play - 10);
    }
    if (pet.stats.energy < 20) {
      base.sleep += 40;
      base.walk = Math.max(0, base.walk - 15);
      base.play = Math.max(0, base.play - 15);
    }
    if (pet.stats.mood < 20) {
      base.hide += 20;
      base.interact = Math.max(0, base.interact - 10);
    }

    return base;
  }, [pet]);

  // ── Pick next state based on weighted random ────────────────
  const pickNextState = useCallback((currentState: AIState): AIState => {
    const weights = getModifiedWeights(currentState);
    const entries = Object.entries(weights) as [AIState, number][];
    const totalWeight = entries.reduce((sum, [, w]) => sum + w, 0);
    if (totalWeight <= 0) return 'idle';

    let roll = rngRef.current() * totalWeight;
    for (const [state, weight] of entries) {
      roll -= weight;
      if (roll <= 0) return state;
    }
    return 'idle';
  }, [getModifiedWeights]);

  // ── Get random duration for a state ─────────────────────────
  const getStateDuration = useCallback((state: AIState): number => {
    const [min, max] = STATE_DURATIONS[state];
    return min + rngRef.current() * (max - min);
  }, []);

  // ── Move pet toward a target position ───────────────────────
  const moveToward = useCallback((
    current: { x: number; y: number },
    target: { x: number; y: number },
    speed: number,
  ): { x: number; y: number; vx: number; vy: number } => {
    const dx = target.x - current.x;
    const dy = target.y - current.y;
    const dist = Math.sqrt(dx * dx + dy * dy);

    if (dist < 2) return { ...current, vx: 0, vy: 0 };

    const vx = (dx / dist) * speed;
    const vy = (dy / dist) * speed;

    return {
      x: clamp(current.x + vx, 1, roomBounds.width - 1),
      y: clamp(current.y + vy, 1, roomBounds.height - 1),
      vx,
      vy,
    };
  }, [roomBounds]);

  // ── Main update loop ────────────────────────────────────────
  const updateAI = useCallback(() => {
    if (!pet || !enabled) return;

    const now = Date.now();
    const dt = Math.min(now - lastUpdateRef.current, 1000); // cap at 1s
    lastUpdateRef.current = now;

    setBehavior(prev => {
      let { currentState, stateTimer, position, velocity, animationFrame } = prev;

      stateTimer -= dt;

      // State transition
      if (stateTimer <= 0) {
        const nextState = pickNextState(currentState);
        stateTimer = getStateDuration(nextState);
        animationFrame = 0;
        return {
          ...prev,
          currentState: nextState,
          targetState: nextState,
          stateTimer,
          animationFrame,
        };
      }

      // State-specific behavior
      switch (currentState) {
        case 'walk': {
          // Wander randomly
          const target = {
            x: position.x + (rngRef.current() - 0.5) * roomBounds.width * 0.3,
            y: position.y + (rngRef.current() - 0.5) * roomBounds.height * 0.3,
          };
          const newPos = moveToward(position, {
            x: clamp(target.x, 2, roomBounds.width - 2),
            y: clamp(target.y, 2, roomBounds.height - 2),
          }, 0.5);
          animationFrame = (animationFrame + 1) % 4;
          return { ...prev, position: { x: newPos.x, y: newPos.y }, velocity: { x: newPos.vx, y: newPos.vy }, animationFrame, stateTimer };
        }

        case 'play': {
          // Bounce around
          const bounceX = position.x + (Math.sin(now / 200) * 3);
          const bounceY = position.y + (Math.cos(now / 300) * 2);
          animationFrame = (now % 600 < 300) ? 0 : 1;
          return {
            ...prev,
            position: {
              x: clamp(bounceX, 2, roomBounds.width - 2),
              y: clamp(bounceY, 2, roomBounds.height - 2),
            },
            velocity: { x: Math.sin(now / 200) * 0.3, y: Math.cos(now / 300) * 0.2 },
            animationFrame,
            stateTimer,
          };
        }

        case 'sleep': {
          // Stay still, no movement
          return { ...prev, velocity: { x: 0, y: 0 }, stateTimer };
        }

        case 'idle': {
          // Subtle idle animation
          animationFrame = (now % 1000 < 500) ? 0 : 1;
          return { ...prev, velocity: { x: 0, y: 0 }, animationFrame, stateTimer };
        }

        default:
          return { ...prev, stateTimer };
      }
    });

    // Update pet state in store
    updatePet(petId, {
      state: behavior.currentState as PetState,
      position: behavior.position,
    });

    // Stat decay
    const minutesElapsed = dt / 60000;
    if (pet) {
      updatePetStats(petId, {
        hunger: clamp(pet.stats.hunger - 0.1 * minutesElapsed, 0, 100),
        mood: clamp(pet.stats.mood - 0.05 * minutesElapsed, 0, 100),
        energy: clamp(
          pet.stats.energy + (behavior.currentState === 'sleep' ? 0.5 : -0.1) * minutesElapsed,
          0,
          100,
        ),
      });
    }
  }, [pet, enabled, pickNextState, getStateDuration, moveToward, roomBounds, petId, updatePet, updatePetStats]);

  // ── Animation frame timer (60fps for smooth pixel animation) ─
  useEffect(() => {
    if (!enabled) return;

    animationTimerRef.current = setInterval(updateAI, 1000 / 60);
    return () => {
      if (animationTimerRef.current) clearInterval(animationTimerRef.current);
    };
  }, [enabled, updateAI]);

  // ── Force state (for player interactions) ───────────────────
  const forceState = useCallback((state: AIState, duration?: number) => {
    setBehavior(prev => ({
      ...prev,
      currentState: state,
      stateTimer: duration || getStateDuration(state),
      animationFrame: 0,
    }));
  }, [getStateDuration]);

  return {
    ...behavior,
    forceState,
    isFacingRight: behavior.velocity.x >= 0,
  };
}
