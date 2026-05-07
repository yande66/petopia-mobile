import { create } from 'zustand';
import type { Pet, PetStats } from '@shared/types';

interface PetState {
  pets: Pet[];
  selectedPetId: string | null;

  // Actions
  addPet: (pet: Pet) => void;
  removePet: (petId: string) => void;
  updatePet: (petId: string, updates: Partial<Pet>) => void;
  updatePetStats: (petId: string, stats: Partial<PetStats>) => void;
  selectPet: (petId: string | null) => void;
  setPets: (pets: Pet[]) => void;
}

export const usePetStore = create<PetState>((set) => ({
  pets: [],
  selectedPetId: null,

  addPet: (pet) =>
    set((state) => ({
      pets: state.pets.length < 3
        ? [...state.pets, pet]
        : state.pets,
    })),

  removePet: (petId) =>
    set((state) => ({
      pets: state.pets.filter((p) => p.id !== petId),
      selectedPetId: state.selectedPetId === petId ? null : state.selectedPetId,
    })),

  updatePet: (petId, updates) =>
    set((state) => ({
      pets: state.pets.map((p) =>
        p.id === petId ? { ...p, ...updates } : p
      ),
    })),

  updatePetStats: (petId, stats) =>
    set((state) => ({
      pets: state.pets.map((p) =>
        p.id === petId
          ? { ...p, stats: { ...p.stats, ...stats } }
          : p
      ),
    })),

  selectPet: (petId) => set({ selectedPetId: petId }),

  setPets: (pets) => set({ pets: pets.slice(0, 3) }),
}));
