/**
 * Room Interaction Hook
 *
 * Manages all user interactions within the room:
 * - Tap pet to select / show detail
 * - Drag pet to reposition
 * - Drag item to reposition (in edit mode)
 * - Long press pet for context menu
 * - Pinch to zoom (room view)
 */

import { useCallback, useRef, useState } from 'react';
import { usePetStore, useRoomStore } from '@shared/store';
import { snapToGrid } from '@shared/utils/pixel';
import { tokens } from '@shared/constants/theme';
import type { GestureResponderEvent } from 'react-native';

const TILE_SIZE = tokens.tileSize;

interface DragState {
  isDragging: boolean;
  dragTarget: 'pet' | 'item' | null;
  targetId: string | null;
  startX: number;
  startY: number;
  currentX: number;
  currentY: number;
  offsetX: number;
  offsetY: number;
}

interface UseRoomInteractionOptions {
  gridCols: number;
  gridRows: number;
  onPetPress?: (petId: string) => void;
  onPetLongPress?: (petId: string, x: number, y: number) => void;
}

export function useRoomInteraction(options: UseRoomInteractionOptions) {
  const { gridCols, gridRows, onPetPress, onPetLongPress } = options;
  const { pets, selectedPetId, selectPet, updatePet } = usePetStore();
  const { isEditing, items, moveItem } = useRoomStore();

  const [dragState, setDragState] = useState<DragState>({
    isDragging: false,
    dragTarget: null,
    targetId: null,
    startX: 0,
    startY: 0,
    currentX: 0,
    currentY: 0,
    offsetX: 0,
    offsetY: 0,
  });

  const longPressTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const touchStartRef = useRef<{ x: number; y: number; time: number }>({ x: 0, y: 0, time: 0 });

  // Hit test: find which pet is at the given canvas position
  const hitTestPet = useCallback(
    (canvasX: number, canvasY: number) => {
      const gridX = canvasX / TILE_SIZE;
      const gridY = canvasY / TILE_SIZE;
      const hitRadius = 2; // grid units

      for (let i = pets.length - 1; i >= 0; i--) {
        const pet = pets[i];
        const dx = Math.abs(pet.position.x - gridX);
        const dy = Math.abs(pet.position.y - gridY);
        if (dx < hitRadius && dy < hitRadius) {
          return pet;
        }
      }
      return null;
    },
    [pets],
  );

  // Hit test for items
  const hitTestItem = useCallback(
    (canvasX: number, canvasY: number) => {
      if (!isEditing) return null;
      const gridX = Math.floor(canvasX / TILE_SIZE);
      const gridY = Math.floor(canvasY / TILE_SIZE);

      for (let i = items.length - 1; i >= 0; i--) {
        const item = items[i];
        const size = getItemSize(item.itemId);
        if (
          gridX >= item.positionX &&
          gridX < item.positionX + size[0] &&
          gridY >= item.positionY &&
          gridY < item.positionY + size[1]
        ) {
          return item;
        }
      }
      return null;
    },
    [items, isEditing],
  );

  const handleTouchStart = useCallback(
    (event: GestureResponderEvent) => {
      const { pageX, pageY } = event.nativeEvent;
      touchStartRef.current = { x: pageX, y: pageY, time: Date.now() };

      // Start long press timer
      longPressTimerRef.current = setTimeout(() => {
        const pet = hitTestPet(pageX, pageY);
        if (pet && onPetLongPress) {
          onPetLongPress(pet.id, pageX, pageY);
        }
      }, 500);
    },
    [hitTestPet, onPetLongPress],
  );

  const handleTouchMove = useCallback(
    (event: GestureResponderEvent) => {
      const { pageX, pageY } = event.nativeEvent;

      // Cancel long press if moved too far
      const dx = Math.abs(pageX - touchStartRef.current.x);
      const dy = Math.abs(pageY - touchStartRef.current.y);
      if (dx > 10 || dy > 10) {
        if (longPressTimerRef.current) {
          clearTimeout(longPressTimerRef.current);
          longPressTimerRef.current = null;
        }
      }

      if (!dragState.isDragging) {
        // Check if we should start dragging
        const pet = hitTestPet(pageX, pageY);
        const item = hitTestItem(pageX, pageY);

        if (pet && dx + dy > 15) {
          setDragState({
            isDragging: true,
            dragTarget: 'pet',
            targetId: pet.id,
            startX: pageX,
            startY: pageY,
            currentX: pageX,
            currentY: pageY,
            offsetX: pageX - pet.position.x * TILE_SIZE,
            offsetY: pageY - pet.position.y * TILE_SIZE,
          });
        } else if (item && dx + dy > 15) {
          setDragState({
            isDragging: true,
            dragTarget: 'item',
            targetId: item.id,
            startX: pageX,
            startY: pageY,
            currentX: pageX,
            currentY: pageY,
            offsetX: pageX - item.positionX * TILE_SIZE,
            offsetY: pageY - item.positionY * TILE_SIZE,
          });
        }
      } else {
        // Update drag position
        setDragState(prev => ({
          ...prev,
          currentX: pageX,
          currentY: pageY,
        }));
      }
    },
    [dragState.isDragging, hitTestPet, hitTestItem],
  );

  const handleTouchEnd = useCallback(
    (event: GestureResponderEvent) => {
      // Clear long press timer
      if (longPressTimerRef.current) {
        clearTimeout(longPressTimerRef.current);
        longPressTimerRef.current = null;
      }

      const { pageX, pageY } = event.nativeEvent;
      const duration = Date.now() - touchStartRef.current.time;
      const dx = Math.abs(pageX - touchStartRef.current.x);
      const dy = Math.abs(pageY - touchStartRef.current.y);

      if (dragState.isDragging) {
        // End drag
        if (dragState.dragTarget === 'pet' && dragState.targetId) {
          const gridX = snapToGrid((pageX - dragState.offsetX) / TILE_SIZE);
          const gridY = snapToGrid((pageY - dragState.offsetY) / TILE_SIZE);
          updatePet(dragState.targetId, {
            position: {
              x: Math.max(1, Math.min(gridCols - 1, gridX)),
              y: Math.max(1, Math.min(gridRows - 1, gridY)),
            },
          });
        } else if (dragState.dragTarget === 'item' && dragState.targetId) {
          const gridX = snapToGrid((pageX - dragState.offsetX) / TILE_SIZE);
          const gridY = snapToGrid((pageY - dragState.offsetY) / TILE_SIZE);
          moveItem(dragState.targetId, gridX, gridY);
        }

        setDragState({
          isDragging: false,
          dragTarget: null,
          targetId: null,
          startX: 0,
          startY: 0,
          currentX: 0,
          currentY: 0,
          offsetX: 0,
          offsetY: 0,
        });
        return;
      }

      // Tap (short, minimal movement)
      if (duration < 300 && dx < 10 && dy < 10) {
        const pet = hitTestPet(pageX, pageY);
        if (pet) {
          selectPet(pet.id);
          onPetPress?.(pet.id);
        } else {
          selectPet(null);
        }
      }
    },
    [
      dragState,
      hitTestPet,
      gridCols,
      gridRows,
      updatePet,
      moveItem,
      selectPet,
      onPetPress,
    ],
  );

  const getDragOffset = useCallback(() => {
    if (!dragState.isDragging) return { x: 0, y: 0 };
    return {
      x: dragState.currentX - dragState.startX,
      y: dragState.currentY - dragState.startY,
    };
  }, [dragState]);

  return {
    isDragging: dragState.isDragging,
    dragTarget: dragState.dragTarget,
    dragTargetId: dragState.targetId,
    dragOffset: getDragOffset(),
    handleTouchStart,
    handleTouchMove,
    handleTouchEnd,
    hitTestPet,
    hitTestItem,
  };
}

// ── Helpers ──────────────────────────────────────────────────
function getItemSize(itemId: string): [number, number] {
  const sizes: Record<string, [number, number]> = {
    sofa: [3, 1], bed: [3, 2], table: [2, 2], chair: [1, 1],
    bookshelf: [2, 3], rug: [3, 2], plant: [1, 1], lamp: [1, 1],
    painting: [2, 1], curtain: [2, 1], pet_bowl: [1, 1],
    pet_toy: [1, 1], pet_house: [2, 2],
  };
  return sizes[itemId] || [1, 1];
}
