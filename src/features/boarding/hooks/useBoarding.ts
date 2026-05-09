/**
 * useBoarding - Boarding system hook
 *
 * Manages boarding listings, certification, search/filter, and reviews.
 * In production, synced via Supabase.
 */

import { useCallback, useMemo } from 'react';
import { useBoardingStore, type BoardingFilter } from '@features/boarding/store/boardingStore';
import { useAuthStore } from '@shared/store';
import type { BoardingListing, BoardingCert, BoardingReview, BoardingType } from '@shared/types';

// ── Mock listings ──────────────────────────────────────────────
const MOCK_LISTINGS: BoardingListing[] = [
  {
    id: 'bl1', userId: 'u1', type: 'offer',
    petInfo: { species: 'cat', breed: '不限', age: 0, size: 'small', temperament: '温顺' },
    location: '上海市浦东新区',
    dateRange: { start: '2026-06-01', end: '2026-06-15' },
    requirements: { hasExperience: true, hasYard: false, noOtherPets: false, canMedicate: true },
    status: 'active', createdAt: '2026-05-01',
  },
  {
    id: 'bl2', userId: 'u2', type: 'request',
    petInfo: { species: 'dog', breed: '金毛', age: 2, size: 'large', temperament: '活泼友善' },
    location: '北京市朝阳区',
    dateRange: { start: '2026-06-10', end: '2026-06-20' },
    requirements: { hasExperience: true, hasYard: true, noOtherPets: true, canMedicate: false },
    status: 'active', createdAt: '2026-05-02',
  },
  {
    id: 'bl3', userId: 'u3', type: 'offer',
    petInfo: { species: 'rabbit', breed: '侏儒兔', age: 1, size: 'small', temperament: '胆小温顺' },
    location: '上海市徐汇区',
    dateRange: { start: '2026-06-05', end: '2026-06-12' },
    requirements: { hasExperience: false, hasYard: false, noOtherPets: true, canMedicate: false },
    status: 'active', createdAt: '2026-05-03',
  },
  {
    id: 'bl4', userId: 'u4', type: 'offer',
    petInfo: { species: 'dog', breed: '柯基', age: 3, size: 'medium', temperament: '亲人活泼' },
    location: '广州市天河区',
    dateRange: { start: '2026-06-15', end: '2026-06-25' },
    requirements: { hasExperience: true, hasYard: true, noOtherPets: false, canMedicate: true },
    status: 'active', createdAt: '2026-05-04',
  },
  {
    id: 'bl5', userId: 'u5', type: 'request',
    petInfo: { species: 'cat', breed: '英短', age: 1, size: 'small', temperament: '黏人安静' },
    location: '杭州市西湖区',
    dateRange: { start: '2026-06-20', end: '2026-06-28' },
    requirements: { hasExperience: true, hasYard: false, noOtherPets: false, canMedicate: false },
    status: 'active', createdAt: '2026-05-05',
  },
];

const MOCK_USER_NAMES: Record<string, { name: string; rating: number; avatar: string }> = {
  u1: { name: '猫咪专家', rating: 4.8, avatar: '女' },
  u2: { name: '出差达人', rating: 4.5, avatar: '男' },
  u3: { name: '小兔之家', rating: 4.9, avatar: '童' },
  u4: { name: '柯基小院', rating: 4.6, avatar: '童' },
  u5: { name: '猫奴阿喵', rating: 4.7, avatar: '女' },
};

export function useBoarding() {
  const {
    myCert,
    certStatus,
    listings,
    myListings,
    activeFilter,
    reviews,
    submitCert,
    setCertStatus,
    addListing,
    removeListing,
    closeListing,
    setFilter,
    resetFilter,
    addReview,
  } = useBoardingStore();

  const user = useAuthStore(s => s.user);

  // ── Init mock data ────────────────────────────────────────
  const initListings = useCallback(() => {
    if (listings.length === 0) {
      MOCK_LISTINGS.forEach(l => addListing(l));
    }
  }, [listings.length, addListing]);

  // ── Filtered listings ─────────────────────────────────────
  const filteredListings = useMemo(() => {
    return listings.filter(l => {
      if (activeFilter.type && l.type !== activeFilter.type) return false;
      if (activeFilter.species && l.petInfo.species !== activeFilter.species) return false;
      if (activeFilter.size && l.petInfo.size !== activeFilter.size) return false;
      if (activeFilter.location && !l.location.includes(activeFilter.location)) return false;
      if (activeFilter.hasExperience && !l.requirements.hasExperience) return false;
      if (activeFilter.hasYard && !l.requirements.hasYard) return false;
      return true;
    });
  }, [listings, activeFilter]);

  // ── Get user name/rating ──────────────────────────────────
  const getUserInfo = useCallback((userId: string) => {
    return MOCK_USER_NAMES[userId] || { name: '未知用户', rating: 0, avatar: '人' };
  }, []);

  // ── Submit new listing ────────────────────────────────────
  const postListing = useCallback((data: {
    type: BoardingType;
    species: string;
    breed: string;
    age: number;
    size: string;
    location: string;
    startDate: string;
    endDate: string;
    requirements: BoardingListing['requirements'];
  }) => {
    const listing: BoardingListing = {
      id: `my_${Date.now()}`,
      userId: user?.id || 'me',
      type: data.type,
      petInfo: {
        species: data.species,
        breed: data.breed,
        age: data.age,
        size: data.size,
        temperament: '',
      },
      location: data.location,
      dateRange: { start: data.startDate, end: data.endDate },
      requirements: data.requirements,
      status: 'active',
      createdAt: new Date().toISOString(),
    };
    addListing(listing);
    return listing;
  }, [user, addListing]);

  // ── Submit certification ──────────────────────────────────
  const certify = useCallback((certType: BoardingCert['certType'], name: string, idNumber: string) => {
    const cert: BoardingCert = {
      id: `cert_${Date.now()}`,
      userId: user?.id || 'me',
      certType,
      certStatus: 'pending',
      certData: { name, idNumber },
      verifiedAt: undefined,
    };
    submitCert(cert);
  }, [user, submitCert]);

  // ── Submit review ─────────────────────────────────────────
  const reviewListing = useCallback((listingId: string, revieweeId: string, rating: number, comment: string) => {
    const review: BoardingReview = {
      id: `rev_${Date.now()}`,
      listingId,
      reviewerId: user?.id || 'me',
      revieweeId,
      rating,
      comment,
      createdAt: new Date().toISOString(),
    };
    addReview(review);
  }, [user, addReview]);

  return {
    // State
    myCert,
    certStatus,
    listings: filteredListings,
    allListings: listings,
    myListings,
    activeFilter,
    reviews,

    // Init
    initListings,

    // Actions
    postListing,
    removeListing,
    closeListing,
    certify,
    setFilter,
    resetFilter,
    reviewListing,
    getUserInfo,
  };
}
