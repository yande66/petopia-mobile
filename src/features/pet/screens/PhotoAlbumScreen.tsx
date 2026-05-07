import React, { useState } from 'react';
import { View, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { PixelText, PixelButton, PixelCard } from '@shared/components';
import { colors, spacing } from '@shared/constants/theme';
import { usePetStore } from '@shared/store';

interface PhotoAlbumScreenProps {
  route: { params: { petId: string } };
}

export const PhotoAlbumScreen: React.FC<PhotoAlbumScreenProps> = ({ route }) => {
  const { petId } = route.params;
  const { pets, updatePet } = usePetStore();
  const pet = pets.find(p => p.id === petId);

  const handleAddPhoto = () => {
    // In production: use expo-image-picker to select photo, upload to Supabase Storage
    const newPhoto = `photo_${Date.now()}`;
    if (pet) {
      updatePet(petId, { photos: [...pet.photos, newPhoto] });
    }
  };

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.grid}>
        {pet?.photos.map((photo, i) => (
          <TouchableOpacity key={i} style={styles.photoItem}>
            <View style={styles.photoPlaceholder}>
              <PixelText variant="h1">🖼️</PixelText>
              <PixelText variant="caption" color={colors.textMuted}>#{i + 1}</PixelText>
            </View>
          </TouchableOpacity>
        ))}
        <TouchableOpacity style={styles.addButton} onPress={handleAddPhoto}>
          <PixelText variant="h1" color={colors.warmGray}>+</PixelText>
          <PixelText variant="caption" color={colors.textMuted}>添加照片</PixelText>
        </TouchableOpacity>
      </ScrollView>

      <View style={styles.footer}>
        <PixelButton variant="primary" size="md" title="📸 拍摄/上传照片" onPress={handleAddPhoto} fullWidth />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.cream },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    padding: spacing.md,
    gap: spacing.sm,
  },
  photoItem: {
    width: '30%',
    aspectRatio: 1,
  },
  photoPlaceholder: {
    flex: 1,
    borderWidth: 2,
    borderColor: colors.border,
    borderRadius: 4,
    backgroundColor: colors.surfaceDark,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 4,
  },
  addButton: {
    width: '30%',
    aspectRatio: 1,
    borderWidth: 2,
    borderColor: colors.border,
    borderStyle: 'dashed',
    borderRadius: 4,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 4,
  },
  footer: { padding: spacing.md, paddingBottom: spacing.xl },
});
