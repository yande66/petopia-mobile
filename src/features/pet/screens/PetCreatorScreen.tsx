import React, { useState } from 'react';
import { View, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { PixelText, PixelButton, PixelCard, PixelInput, PixelBadge } from '@shared/components';
import { colors, spacing, PET_SPECIES, PERSONALITY_TYPES } from '@shared/constants/theme';
import { usePetStore } from '@shared/store';
import { generateSeed } from '@shared/utils/pixel';
import type { Pet, PetPersonality, PetAvatarConfig, PersonalityId } from '@shared/types';

const SPECIES_OPTIONS = PET_SPECIES;
const PERSONALITY_OPTIONS = PERSONALITY_TYPES;

interface PetCreatorScreenProps {
  navigation: any;
}

export const PetCreatorScreen: React.FC<PetCreatorScreenProps> = ({ navigation }) => {
  const { addPet, pets } = usePetStore();
  const [step, setStep] = useState(0); // 0: species, 1: appearance, 2: personality, 3: info
  const [species, setSpecies] = useState('dog');
  const [name, setName] = useState('');
  const [breed, setBreed] = useState('');
  const [personality, setPersonality] = useState<PersonalityId>('lively');
  const [avatarConfig, setAvatarConfig] = useState<PetAvatarConfig>({
    bodyShape: 'normal',
    color: '#C4956A',
    eyes: 'round',
    ears: 'pointy',
    tail: 'short',
    pattern: 'solid',
    accessory: 'none',
  });

  const handleCreate = () => {
    if (!name.trim()) return;
    if (pets.length >= 3) return;

    const pers = PERSONALITY_TYPES.find(p => p.id === personality)!;
    const newPet: Pet = {
      id: `pet_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`,
      ownerId: 'local_user',
      name: name.trim(),
      species,
      breed: breed.trim(),
      personality: { type: personality, traits: pers.traits },
      avatarConfig,
      isRealCertified: false,
      photos: [],
      stats: { hunger: 80, mood: 90, energy: 85 },
      state: 'idle',
      position: { x: 4, y: 5 },
      createdAt: new Date().toISOString(),
    };

    addPet(newPet);
    navigation.goBack();
  };

  const renderStep = () => {
    switch (step) {
      case 0:
        return (
          <View style={styles.stepContent}>
            <PixelText variant="h3" color={colors.brownDark} align="center">
              选择物种
            </PixelText>
            <View style={styles.speciesGrid}>
              {SPECIES_OPTIONS.map((s) => (
                <TouchableOpacity
                  key={s.id}
                  style={[styles.speciesCard, species === s.id && styles.speciesCardActive]}
                  onPress={() => setSpecies(s.id)}
                >
                  <PixelText variant="h1">{s.emoji}</PixelText>
                  <PixelText variant="body" color={species === s.id ? colors.wood : colors.textSecondary}>
                    {s.label}
                  </PixelText>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        );

      case 1:
        return (
          <View style={styles.stepContent}>
            <PixelText variant="h3" color={colors.brownDark} align="center">
              外观定制
            </PixelText>
            <PixelCard variant="inset" style={styles.appearancePreview}>
              <PixelText variant="h1">{SPECIES_OPTIONS.find(s => s.id === species)?.emoji}</PixelText>
              <PixelText variant="caption" color={colors.textMuted}>
                像素精灵预览区域
              </PixelText>
            </PixelCard>

            <View style={styles.appearanceOptions}>
              {(['bodyShape', 'color', 'ears', 'pattern'] as const).map((key) => (
                <View key={key} style={styles.appearanceRow}>
                  <PixelText variant="label" color={colors.textSecondary}>
                    {key === 'bodyShape' ? '体型' : key === 'color' ? '颜色' : key === 'ears' ? '耳朵' : '花纹'}
                  </PixelText>
                  <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                    {['normal', 'chubby', 'slim'].map((opt) => (
                      <TouchableOpacity
                        key={opt}
                        style={[
                          styles.appearanceOption,
                          avatarConfig[key as keyof PetAvatarConfig] === opt && styles.appearanceOptionActive,
                        ]}
                        onPress={() => setAvatarConfig(prev => ({ ...prev, [key]: opt }))}
                      >
                        <PixelText variant="caption" color={colors.textSecondary}>{opt}</PixelText>
                      </TouchableOpacity>
                    ))}
                  </ScrollView>
                </View>
              ))}
            </View>
          </View>
        );

      case 2:
        return (
          <View style={styles.stepContent}>
            <PixelText variant="h3" color={colors.brownDark} align="center">
              设定性格
            </PixelText>
            <PixelText variant="body" color={colors.textSecondary} align="center">
              性格会影响宠物的行为模式
            </PixelText>

            <View style={styles.personalityGrid}>
              {PERSONALITY_OPTIONS.map((p) => (
                <TouchableOpacity
                  key={p.id}
                  style={[styles.personalityCard, personality === p.id && { borderColor: p.color, backgroundColor: p.color + '20' }]}
                  onPress={() => setPersonality(p.id)}
                >
                  <PixelText variant="h2">{p.emoji}</PixelText>
                  <PixelText variant="body" color={colors.textPrimary}>{p.label}</PixelText>
                  <PixelText variant="caption" color={colors.textMuted}>
                    {Object.entries(p.traits).filter(([_, v]) => v > 0).map(([k]) => {
                      const labels: Record<string, string> = { play: '爱玩', social: '社交', sleep: '爱睡', explore: '好奇', eat: '贪吃', hide: '胆小' };
                      return labels[k] || k;
                    }).join('·')}
                  </PixelText>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        );

      case 3:
        return (
          <View style={styles.stepContent}>
            <PixelText variant="h3" color={colors.brownDark} align="center">
              基本信息
            </PixelText>

            <PixelInput
              label="宠物名字"
              placeholder="给小伙伴起个名字"
              value={name}
              onChangeText={setName}
              maxLength={12}
            />

            <PixelInput
              label="品种（选填）"
              placeholder="如：金毛、英短、垂耳兔"
              value={breed}
              onChangeText={setBreed}
              maxLength={20}
            />

            <TouchableOpacity style={styles.certOption}>
              <PixelText variant="body" color={colors.textSecondary}>
                📋 认证现实宠物（上传证明材料）
              </PixelText>
              <PixelBadge label="可选" variant="info" size="sm" />
            </TouchableOpacity>

            <PixelButton
              variant="primary"
              size="lg"
              title="🎉 完成创建"
              onPress={handleCreate}
              fullWidth
              disabled={!name.trim()}
            />
          </View>
        );

      default:
        return null;
    }
  };

  return (
    <View style={styles.container}>
      {/* Step indicator */}
      <View style={styles.steps}>
        {['物种', '外观', '性格', '信息'].map((label, i) => (
          <React.Fragment key={i}>
            <View style={[styles.stepDot, step >= i && styles.stepDotActive]}>
              <PixelText variant="caption" color={step >= i ? colors.textInverse : colors.textMuted}>
                {i + 1}
              </PixelText>
            </View>
            <PixelText variant="caption" color={step >= i ? colors.wood : colors.textMuted}>
              {label}
            </PixelText>
            {i < 3 && <View style={[styles.stepLine, step > i && styles.stepLineActive]} />}
          </React.Fragment>
        ))}
      </View>

      <ScrollView style={styles.content} contentContainerStyle={{ paddingBottom: 40 }}>
        {renderStep()}
      </ScrollView>

      {/* Navigation buttons */}
      <View style={styles.bottomNav}>
        {step > 0 ? (
          <PixelButton variant="ghost" size="md" title="上一步" onPress={() => setStep(s => s - 1)} />
        ) : (
          <View />
        )}
        {step < 3 ? (
          <PixelButton variant="primary" size="md" title="下一步" onPress={() => setStep(s => s + 1)} />
        ) : null}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.cream },
  steps: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.md,
    gap: 6,
  },
  stepDot: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: colors.borderLight,
    justifyContent: 'center',
    alignItems: 'center',
  },
  stepDotActive: {
    backgroundColor: colors.wood,
  },
  stepLine: {
    width: 20,
    height: 2,
    backgroundColor: colors.borderLight,
  },
  stepLineActive: {
    backgroundColor: colors.wood,
  },
  content: { flex: 1 },
  stepContent: {
    padding: spacing.md,
    gap: spacing.md,
  },
  speciesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    justifyContent: 'center',
  },
  speciesCard: {
    width: 90,
    height: 90,
    borderWidth: 2,
    borderColor: colors.border,
    borderRadius: 8,
    backgroundColor: colors.surface,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 4,
  },
  speciesCardActive: {
    borderColor: colors.wood,
    backgroundColor: colors.creamDark,
  },
  appearancePreview: {
    height: 120,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 4,
  },
  appearanceOptions: { gap: spacing.sm },
  appearanceRow: { gap: 4 },
  appearanceOption: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderWidth: 2,
    borderColor: colors.border,
    borderRadius: 6,
    marginRight: 6,
    backgroundColor: colors.surface,
  },
  appearanceOptionActive: {
    borderColor: colors.wood,
    backgroundColor: colors.creamDark,
  },
  personalityGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    justifyContent: 'center',
  },
  personalityCard: {
    width: 140,
    padding: spacing.md,
    borderWidth: 2,
    borderColor: colors.border,
    borderRadius: 8,
    backgroundColor: colors.surface,
    alignItems: 'center',
    gap: 4,
  },
  certOption: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: spacing.sm,
    borderWidth: 2,
    borderColor: colors.border,
    borderStyle: 'dashed',
    borderRadius: 8,
  },
  bottomNav: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: spacing.md,
    paddingBottom: spacing.xl,
  },
});
