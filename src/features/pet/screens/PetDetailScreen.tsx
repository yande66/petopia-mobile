import React from 'react';
import { View, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { PixelText, PixelButton, PixelCard, PixelBadge, PixelIcon, PixelSpriteSVG } from '@shared/components';
import type { PixelIconName } from '@shared/components';
import { colors, spacing, PERSONALITY_TYPES, INTERACTION_TYPES } from '@shared/constants/theme';
import { usePetStore } from '@shared/store';
import { generatePetSprite } from '@shared/utils/sprites';
import { clamp } from '@shared/utils/pixel';

const DETAIL_INTERACTION_ICONS: Record<string, PixelIconName> = {
  pet_pet: 'like',
  feed: 'food',
  play: 'play',
  sleep: 'sleep',
  clean: 'wash',
  talk: 'chat',
};

interface PetDetailScreenProps {
  route: { params: { petId: string } };
  navigation: any;
}

export const PetDetailScreen: React.FC<PetDetailScreenProps> = ({ route, navigation }) => {
  const { petId } = route.params;
  const { pets, updatePetStats } = usePetStore();
  const pet = pets.find(p => p.id === petId);

  if (!pet) {
    return (
      <View style={styles.container}>
        <PixelText variant="h2" color={colors.error}>宠物未找到</PixelText>
      </View>
    );
  }

  const personality = PERSONALITY_TYPES.find(p => p.id === pet.personality.type);

  const handleInteraction = (type: string) => {
    const interaction = Object.values(INTERACTION_TYPES).find(i => i.id === type);
    if (!interaction) return;
    updatePetStats(pet.id, {
      hunger: clamp(pet.stats.hunger + (interaction.hungerGain || 0), 0, 100),
      mood: clamp(pet.stats.mood + (interaction.moodGain || 0), 0, 100),
      energy: clamp(pet.stats.energy + (interaction.energyCost || 0), 0, 100),
    });
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.scrollContent}>
      {/* Pet Avatar & Name */}
      <View style={styles.hero}>
        <PixelSpriteSVG sprite={generatePetSprite(pet.species, pet.avatarConfig)} size={64} />
        <PixelText variant="h1" color={colors.brownDark}>{pet.name}</PixelText>
        <View style={styles.badges}>
          <PixelBadge label={personality?.label || '未知'} variant="heart" />
          {pet.isRealCertified && <PixelBadge label="已认证" variant="success" />}
          <PixelBadge label={pet.breed || '混血'} variant="info" />
        </View>
      </View>

      {/* Stats */}
      <PixelCard variant="default" style={styles.statsCard}>
        <PixelText variant="h3" color={colors.brownDark}>状态</PixelText>
        {([
          { label: '饱腹', value: pet.stats.hunger, color: colors.grass },
          { label: '心情', value: pet.stats.mood, color: colors.heart },
          { label: '精力', value: pet.stats.energy, color: colors.sky },
        ] as const).map((stat) => (
          <View key={stat.label} style={styles.statRow}>
            <PixelText variant="body" color={colors.textSecondary} style={{ width: 40 }}>
              {stat.label}
            </PixelText>
            <View style={styles.statBarBg}>
              <View style={[styles.statBarFill, { width: `${stat.value}%`, backgroundColor: stat.color }]} />
            </View>
            <PixelText variant="caption" color={colors.textMuted} style={{ width: 30 }}>
              {Math.round(stat.value)}%
            </PixelText>
          </View>
        ))}
      </PixelCard>

      {/* Interactions */}
      <PixelCard variant="default" style={styles.interactionsCard}>
        <PixelText variant="h3" color={colors.brownDark}>互动</PixelText>
        <View style={styles.interactions}>
          {Object.values(INTERACTION_TYPES).map((interaction) => (
            <TouchableOpacity
              key={interaction.id}
              style={styles.interactionBtn}
              onPress={() => handleInteraction(interaction.id)}
            >
              <PixelIcon name={DETAIL_INTERACTION_ICONS[interaction.id] || 'heart'} size={24} />
              <PixelText variant="caption" color={colors.textSecondary}>
                {interaction.label}
              </PixelText>
            </TouchableOpacity>
          ))}
        </View>
      </PixelCard>

      {/* Photos */}
      <PixelCard variant="default" style={styles.photosCard}>
        <View style={styles.photosHeader}>
          <PixelText variant="h3" color={colors.brownDark}>照片集</PixelText>
          <PixelButton
            variant="ghost"
            size="sm"
            iconName="plus"
            title="上传"
            onPress={() => navigation.navigate('PhotoAlbum', { petId: pet.id })}
          />
        </View>
        {pet.photos.length === 0 ? (
          <View style={styles.emptyPhotos}>
            <PixelText variant="body" color={colors.textMuted}>
              还没有照片，点击上传记录美好瞬间
            </PixelText>
          </View>
        ) : (
          <View style={styles.photoGrid}>
            {pet.photos.map((photo, i) => (
              <View key={i} style={styles.photoThumb}>
                <PixelIcon name="photo" size={24} />
              </View>
            ))}
          </View>
        )}
      </PixelCard>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.cream },
  scrollContent: { padding: spacing.md, gap: spacing.md, paddingBottom: 40 },
  hero: { alignItems: 'center', gap: spacing.sm, paddingVertical: spacing.lg },
  badges: { flexDirection: 'row', gap: spacing.sm },
  statsCard: { padding: spacing.md, gap: spacing.sm },
  statRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  statBarBg: {
    flex: 1,
    height: 10,
    backgroundColor: colors.borderLight,
    borderWidth: 1,
    borderColor: colors.border,
  },
  statBarFill: { height: '100%' },
  interactionsCard: { padding: spacing.md, gap: spacing.sm },
  interactions: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  interactionBtn: {
    width: 72,
    height: 72,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: colors.border,
    borderRadius: 8,
    backgroundColor: colors.surfaceAlt,
    gap: 2,
  },
  photosCard: { padding: spacing.md, gap: spacing.sm },
  photosHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  emptyPhotos: { padding: spacing.lg, alignItems: 'center' },
  photoGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  photoThumb: {
    width: 72,
    height: 72,
    borderWidth: 2,
    borderColor: colors.border,
    borderRadius: 4,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.surfaceDark,
  },
});
