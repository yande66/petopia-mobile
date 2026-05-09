/**
 * PostBoardingScreen - Publish a boarding offer or request
 */

import React, { useState } from 'react';
import { View, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { PixelText, PixelButton, PixelCard, PixelInput, PixelBadge, PixelSpriteSVG, PixelIcon } from '@shared/components';
import { colors, spacing, PET_SPECIES } from '@shared/constants/theme';
import { useBoarding } from '@features/boarding/hooks/useBoarding';
import { generatePetSprite } from '@shared/utils/sprites';
import type { BoardingType, BoardingListing, PetAvatarConfig } from '@shared/types';

const SIZE_OPTIONS = [
  { id: 'small', label: '小型' },
  { id: 'medium', label: '中型' },
  { id: 'large', label: '大型' },
];

const REQ_OPTIONS: { key: keyof BoardingListing['requirements']; label: string }[] = [
  { key: 'hasExperience', label: '有养宠经验' },
  { key: 'hasYard', label: '有院子/阳台' },
  { key: 'noOtherPets', label: '家中无其他宠物' },
  { key: 'canMedicate', label: '可以喂药' },
];

interface PostBoardingScreenProps {
  route: { params: { type: BoardingType } };
  navigation: any;
}

export const PostBoardingScreen: React.FC<PostBoardingScreenProps> = ({ route, navigation }) => {
  const { type } = route.params;
  const { postListing } = useBoarding();

  const [species, setSpecies] = useState('dog');
  const [breed, setBreed] = useState('');
  const [age, setAge] = useState('');
  const [size, setSize] = useState('medium');
  const [location, setLocation] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [requirements, setRequirements] = useState({
    hasExperience: false,
    hasYard: false,
    noOtherPets: false,
    canMedicate: false,
  });
  const [submitted, setSubmitted] = useState(false);

  const toggleReq = (key: keyof typeof requirements) => {
    setRequirements(prev => ({ ...prev, [key]: !prev[key] }));
  };

  const handleSubmit = () => {
    postListing({
      type,
      species,
      breed,
      age: parseInt(age, 10) || 0,
      size,
      location,
      startDate,
      endDate,
      requirements,
    });
    setSubmitted(true);
    setTimeout(() => navigation.goBack(), 2000);
  };

  if (submitted) {
    return (
      <View style={styles.successContainer}>
        <PixelText variant="h2" color={colors.brownDark} align="center">
          {type === 'offer' ? '寄养供给已发布' : '寄养需求已发布'}
        </PixelText>
        <PixelBadge label="发布成功" variant="success" />
        <PixelText variant="body" color={colors.textSecondary} align="center">
          等待合适的人选联系你
        </PixelText>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.scrollContent}>
      <PixelText variant="h2" color={colors.brownDark} align="center">
        {type === 'offer' ? '发布寄养供给' : '发布寄养需求'}
      </PixelText>
      <PixelText variant="body" color={colors.textSecondary} align="center">
        {type === 'offer'
          ? '告诉大家你可以帮忙照顾什么样的宠物'
          : '告诉大家你需要什么样的寄养人'}
      </PixelText>

      <PixelCard variant="default" style={styles.formCard}>
        <PixelText variant="label" color={colors.textSecondary}>宠物物种</PixelText>
        <View style={styles.speciesRow}>
          {PET_SPECIES.slice(0, 6).map((s) => (
            <TouchableOpacity
              key={s.id}
              style={[styles.speciesOption, species === s.id && styles.speciesOptionActive]}
              onPress={() => setSpecies(s.id)}
            >
              <PixelSpriteSVG
                sprite={generatePetSprite(s.id, { bodyShape: 'normal', color: 'brown', eyes: 'round', ears: 'pointy', tail: 'short', pattern: 'solid', accessory: 'none' } as PetAvatarConfig)}
                size={32}
              />
            </TouchableOpacity>
          ))}
        </View>

        <PixelInput label="品种" placeholder="如：金毛、英短" value={breed} onChangeText={setBreed} />
        <PixelInput label="年龄" placeholder="如：2岁" value={age} onChangeText={setAge} keyboardType="numeric" />

        <PixelText variant="label" color={colors.textSecondary}>体型</PixelText>
        <View style={styles.sizeRow}>
          {SIZE_OPTIONS.map((sz) => (
            <TouchableOpacity
              key={sz.id}
              style={[styles.sizeOption, size === sz.id && styles.sizeOptionActive]}
              onPress={() => setSize(sz.id)}
            >
              <PixelText variant="body" color={size === sz.id ? colors.wood : colors.textSecondary}>
                {sz.label}
              </PixelText>
            </TouchableOpacity>
          ))}
        </View>

        <PixelInput label="所在地区" placeholder="如：上海市浦东新区" value={location} onChangeText={setLocation} />

        <View style={styles.dateRow}>
          <View style={{ flex: 1 }}>
            <PixelInput label="开始日期" placeholder="2026-06-01" value={startDate} onChangeText={setStartDate} />
          </View>
          <View style={{ flex: 1 }}>
            <PixelInput label="结束日期" placeholder="2026-06-15" value={endDate} onChangeText={setEndDate} />
          </View>
        </View>

        <PixelText variant="label" color={colors.textSecondary}>要求</PixelText>
        {REQ_OPTIONS.map((req) => (
          <TouchableOpacity
            key={req.key}
            style={[styles.reqOption, requirements[req.key] && styles.reqOptionActive]}
            onPress={() => toggleReq(req.key)}
          >
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
              <PixelIcon name={requirements[req.key] ? 'check' : 'close'} size={14} />
              <PixelText variant="body" color={requirements[req.key] ? colors.textInverse : colors.textSecondary}>
                {req.label}
              </PixelText>
            </View>
          </TouchableOpacity>
        ))}

        <PixelButton
          variant="primary"
          size="lg"
          title="发布"
          onPress={handleSubmit}
          fullWidth
          disabled={!species || !location}
        />
      </PixelCard>
    </ScrollView>
  );
};
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.cream },
  scrollContent: { padding: spacing.md, gap: spacing.md, paddingBottom: 40 },
  successContainer: {
    flex: 1,
    backgroundColor: colors.cream,
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.xl,
    gap: spacing.md,
  },
  formCard: { padding: spacing.md, gap: spacing.md },
  speciesRow: { flexDirection: 'row', gap: spacing.sm },
  speciesOption: {
    width: 44,
    height: 44,
    borderWidth: 2,
    borderColor: colors.border,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  speciesOptionActive: { borderColor: colors.wood, backgroundColor: colors.creamDark },
  sizeRow: { flexDirection: 'row', gap: spacing.sm },
  sizeOption: {
    flex: 1,
    paddingVertical: spacing.sm,
    borderWidth: 2,
    borderColor: colors.border,
    borderRadius: 8,
    alignItems: 'center',
  },
  sizeOptionActive: { borderColor: colors.wood, backgroundColor: colors.creamDark },
  dateRow: { flexDirection: 'row', gap: spacing.sm },
  reqOption: {
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.sm,
    borderWidth: 2,
    borderColor: colors.border,
    borderRadius: 8,
  },
  reqOptionActive: {
    borderColor: colors.wood,
    backgroundColor: colors.wood,
  },
});
