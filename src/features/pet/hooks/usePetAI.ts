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
import { clamp, seededRandom } from '@shared/utils/pixel';
import type { Pet, PetState, EnvironmentObject } from '@shared/types';

// ── Types ────────────────────────────────────────────────────
export type AIState = PetState | 'hide';

interface AIBehavior {
  currentState: AIState;
  targetState: AIState;
  stateTimer: number;
  animationFrame: number;
  position: { x: number; y: number };
  velocity: { x: number; y: number };
  targetObjectId: string | null;
  subState: string;
  subStateTimer: number;
}

interface UsePetAIOptions {
  petId: string;
  roomBounds: { width: number; height: number };
  environmentObjects?: EnvironmentObject[];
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
  social: number;
  happy: number;
}

const BASE_WEIGHTS: Record<AIState, StateWeights> = {
  idle:  { idle: 60, walk: 20, interact: 5, eat: 8,  sleep: 5,  play: 2,  hide: 0, social: 0, happy: 0 },
  walk:  { idle: 30, walk: 20, interact: 15, eat: 15, sleep: 5,  play: 15, hide: 0, social: 0, happy: 0 },
  interact: { idle: 40, walk: 10, interact: 20, eat: 10, sleep: 5, play: 15, hide: 0, social: 0, happy: 0 },
  eat:   { idle: 35, walk: 15, interact: 10, eat: 15, sleep: 15, play: 10, hide: 0, social: 0, happy: 0 },
  sleep: { idle: 50, walk: 10, interact: 5,  eat: 15, sleep: 10, play: 10, hide: 0, social: 0, happy: 0 },
  play:  { idle: 30, walk: 15, interact: 10, eat: 10, sleep: 10, play: 25, hide: 0, social: 0, happy: 0 },
  hide:  { idle: 30, walk: 0,  interact: 0,  eat: 30, sleep: 30, play: 0,  hide: 10, social: 0, happy: 0 },
  social: { idle: 30, walk: 15, interact: 20, eat: 5,  sleep: 5,  play: 15, hide: 0, social: 0, happy: 0 },
  happy: { idle: 20, walk: 20, interact: 15, eat: 10, sleep: 5, play: 30, hide: 0, social: 0, happy: 0 },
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
  social: [2000, 8000],
  happy: [2000, 6000],
};

// ── Hook ─────────────────────────────────────────────────────
export function usePetAI({ petId, roomBounds, environmentObjects = [], enabled = true }: UsePetAIOptions) {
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
    targetObjectId: null,
    subState: '' as string,
    subStateTimer: 30,
  });

  const rngRef = useRef(seededRandom(Date.now()));
  const lastUpdateRef = useRef(Date.now());
  const animationTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // ── Environment helpers ─────────────────────────────────────
  const findNearestObject = useCallback((type: string): EnvironmentObject | null => {
    if (environmentObjects.length === 0) return null;
    const pos = pet?.position || behavior.position;
    let nearest: EnvironmentObject | null = null;
    let nearestDist = Infinity;
    for (const obj of environmentObjects) {
      if (obj.type !== type) continue;
      const dx = obj.position.x - pos.x;
      const dy = obj.position.y - pos.y;
      const dist = dx * dx + dy * dy;
      if (dist < nearestDist) {
        nearestDist = dist;
        nearest = obj;
      }
    }
    return nearest;
  }, [environmentObjects, pet, behavior.position]);

  const isNearObject = useCallback((obj: EnvironmentObject): boolean => {
    const pos = pet?.position || behavior.position;
    const dx = obj.position.x - pos.x;
    const dy = obj.position.y - pos.y;
    return Math.sqrt(dx * dx + dy * dy) < obj.interactionRadius;
  }, [pet, behavior.position]);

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
          // Check if walking toward an environment object
          const targetObj = prev.targetObjectId
            ? environmentObjects.find(o => o.id === prev.targetObjectId)
            : null;
          const walkTarget = targetObj
            ? targetObj.position
            : {
                x: position.x + (rngRef.current() - 0.5) * roomBounds.width * 0.3,
                y: position.y + (rngRef.current() - 0.5) * roomBounds.height * 0.3,
              };
          const newPos = moveToward(position, {
            x: clamp(walkTarget.x, 2, roomBounds.width - 2),
            y: clamp(walkTarget.y, 2, roomBounds.height - 2),
          }, !targetObj ? 0.5 : 1.2);
          animationFrame = (animationFrame + 1) % 4;

          const atTarget = targetObj && isNearObject(targetObj);
          return {
            ...prev,
            position: { x: newPos.x, y: newPos.y },
            velocity: { x: newPos.vx, y: newPos.vy },
            animationFrame,
            stateTimer,
            ...(atTarget ? { stateTimer: 0, targetObjectId: null } : {}),
          };
        }

        case 'eat': {
          // Find food bowl if hungry
          const bowl = pet && pet.stats.hunger < 40 ? findNearestObject('food_bowl') : null;
          const atBowl = bowl && isNearObject(bowl);
          return {
            ...prev,
            velocity: { x: 0, y: 0 },
            stateTimer,
            ...(bowl && !atBowl ? { currentState: 'walk' as AIState, targetObjectId: bowl.id, stateTimer: 500 } : {}),
          };
        }

        case 'sleep': {
          const bed = pet && pet.stats.energy < 25 ? findNearestObject('bed') : null;
          const atBed = bed && isNearObject(bed);
          return {
            ...prev,
            velocity: { x: 0, y: 0 },
            stateTimer,
            ...(bed && !atBed ? { currentState: 'walk' as AIState, targetObjectId: bed.id, stateTimer: 500 } : {}),
          };
        }

        case 'play': {
          const toy = findNearestObject('toy');
          const atToy = toy && isNearObject(toy);
          // Bounce around or near toy
          const baseX = atToy && toy ? toy.position.x : position.x;
          const baseY = atToy && toy ? toy.position.y : position.y;
          const bounceX = baseX + Math.sin(now / 200) * 3;
          const bounceY = baseY + Math.cos(now / 300) * 2;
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
            ...(toy && !atToy ? { currentState: 'walk' as AIState, targetObjectId: toy.id, stateTimer: 500 } : {}),
          };
        }

        case 'idle': {
          // Idle substates: stretch, groom
          let subState = prev.subState;
          let subTimer = prev.subStateTimer - dt;
          if (subTimer <= 0) {
            const roll = Math.random();
            if (roll < 0.08) { subState = 'stretch'; subTimer = 3000; }
            else if (roll < 0.16) { subState = 'groom'; subTimer = 4000; }
            else { subState = ''; subTimer = 3000 + Math.random() * 5000; }
          }
          // Pet-to-pet proximity
          const allPets = usePetStore.getState().pets;
          const nearbyPet = allPets.find(p => {
            if (p.id === petId) return false;
            const dx = p.position.x - position.x;
            const dy = p.position.y - position.y;
            return Math.sqrt(dx * dx + dy * dy) < 2.5;
          });
          if (nearbyPet && Math.random() < 0.05) {
            const dx = nearbyPet.position.x - position.x;
            return {
              ...prev,
              currentState: 'social',
              stateTimer: getStateDuration('social'),
              velocity: { x: dx > 0 ? 0.5 : -0.5, y: 0 },
              animationFrame: 0,
              subState: '', subStateTimer: 3000,
            };
          }
          animationFrame = (now % 1000 < 500) ? 0 : 1;
          return { ...prev, velocity: { x: 0, y: 0 }, animationFrame, stateTimer, subState, subStateTimer: subTimer };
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
      const behaviorSnap = behavior;
      const nearBowl = findNearestObject('food_bowl');
      const nearBed = findNearestObject('bed');
      const nearToy = findNearestObject('toy');

      const atBowl = nearBowl && isNearObject(nearBowl);
      const atBed = nearBed && isNearObject(nearBed);
      const atToy = nearToy && isNearObject(nearToy);

      updatePetStats(petId, {
        hunger: clamp(
          pet.stats.hunger - 0.1 * minutesElapsed +
            (behaviorSnap.currentState === 'eat' && atBowl ? 3 * minutesElapsed : 0),
          0, 100,
        ),
        mood: clamp(
          pet.stats.mood - 0.05 * minutesElapsed +
            (behaviorSnap.currentState === 'play' && atToy ? 2 * minutesElapsed : 0),
          0, 100,
        ),
        energy: clamp(
          pet.stats.energy +
            (behaviorSnap.currentState === 'sleep'
              ? (atBed ? 3 : 0.5)
              : -0.1) * minutesElapsed,
          0, 100,
        ),
      });
    }
  }, [pet, enabled, pickNextState, getStateDuration, moveToward, roomBounds, petId, updatePet, updatePetStats, findNearestObject, isNearObject, behavior, environmentObjects]);

  // ── Animation frame timer (60fps for smooth pixel animation) ─
  useEffect(() => {
    if (!enabled) return;

    animationTimerRef.current = setInterval(updateAI, 250); // 4fps — sufficient for AI state transitions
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
