/**
 * Boarding Store - manages boarding listings, certifications, and reviews
 */

import { create } from 'zustand';
import type { BoardingListing, BoardingCert, BoardingReview, BoardingType } from '@shared/types';

export interface BoardingFilter {
  species: string;
  location: string;
  size: string;
  minRating: number;
  hasExperience: boolean;
  hasYard: boolean;
  type: BoardingType;
}

interface BoardingStore {
  // Certifications
  myCert: BoardingCert | null;
  certStatus: 'none' | 'pending' | 'verified' | 'rejected';

  // Listings
  listings: BoardingListing[];
  myListings: BoardingListing[];
  activeFilter: BoardingFilter;

  // Reviews
  reviews: Record<string, BoardingReview[]>; // listingId -> reviews

  // Actions - Cert
  submitCert: (cert: BoardingCert) => void;
  setCertStatus: (status: BoardingStore['certStatus']) => void;

  // Actions - Listings
  addListing: (listing: BoardingListing) => void;
  removeListing: (listingId: string) => void;
  closeListing: (listingId: string) => void;
  setFilter: (filter: Partial<BoardingFilter>) => void;
  resetFilter: () => void;

  // Actions - Reviews
  addReview: (review: BoardingReview) => void;
}

const defaultFilter: BoardingFilter = {
  species: '',
  location: '',
  size: '',
  minRating: 0,
  hasExperience: false,
  hasYard: false,
  type: 'offer',
};

export const useBoardingStore = create<BoardingStore>((set, get) => ({
  myCert: null,
  certStatus: 'none',
  listings: [],
  myListings: [],
  activeFilter: { ...defaultFilter },
  reviews: {},

  // ── Cert ───────────────────────────────────────────────
  submitCert: (cert) =>
    set({ myCert: cert, certStatus: 'pending' }),

  setCertStatus: (status) =>
    set({ certStatus: status }),

  // ── Listings ───────────────────────────────────────────
  addListing: (listing) =>
    set((state) => ({
      listings: [listing, ...state.listings],
      myListings: [listing, ...state.myListings],
    })),

  removeListing: (listingId) =>
    set((state) => ({
      listings: state.listings.filter(l => l.id !== listingId),
      myListings: state.myListings.filter(l => l.id !== listingId),
    })),

  closeListing: (listingId) =>
    set((state) => ({
      listings: state.listings.map(l =>
        l.id === listingId ? { ...l, status: 'closed' as const } : l
      ),
      myListings: state.myListings.map(l =>
        l.id === listingId ? { ...l, status: 'closed' as const } : l
      ),
    })),

  setFilter: (filter) =>
    set((state) => ({
      activeFilter: { ...state.activeFilter, ...filter },
    })),

  resetFilter: () =>
    set({ activeFilter: { ...defaultFilter } }),

  // ── Reviews ────────────────────────────────────────────
  addReview: (review) =>
    set((state) => ({
      reviews: {
        ...state.reviews,
        [review.listingId]: [
          ...(state.reviews[review.listingId] || []),
          review,
        ],
      },
    })),
}));
