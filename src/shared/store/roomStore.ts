import { create } from 'zustand';
import type { RoomItem, RoomState } from '@shared/types';

interface RoomStore extends RoomState {
  isEditing: boolean;

  // Actions
  setWallpaper: (id: string) => void;
  setFloor: (id: string) => void;
  addItem: (item: RoomItem) => void;
  removeItem: (itemId: string) => void;
  moveItem: (itemId: string, x: number, y: number) => void;
  setEditing: (editing: boolean) => void;
  setRoom: (room: RoomState) => void;
}

export const useRoomStore = create<RoomStore>((set) => ({
  wallpaper: 'wall_default',
  floor: 'floor_default',
  items: [],
  isEditing: false,

  setWallpaper: (id) => set({ wallpaper: id }),
  setFloor: (id) => set({ floor: id }),

  addItem: (item) =>
    set((state) => ({
      items: [...state.items, item],
    })),

  removeItem: (itemId) =>
    set((state) => ({
      items: state.items.filter((i) => i.id !== itemId),
    })),

  moveItem: (itemId, x, y) =>
    set((state) => ({
      items: state.items.map((i) =>
        i.id === itemId ? { ...i, positionX: x, positionY: y } : i
      ),
    })),

  setEditing: (editing) => set({ isEditing: editing }),

  setRoom: (room) => set(room),
}));
