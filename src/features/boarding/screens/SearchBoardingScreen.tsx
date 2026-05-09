/**
 * SearchBoardingScreen - Filter and search boarding listings
 */

import React, { useCallback } from 'react';
import { View, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { PixelText, PixelButton, PixelCard, PixelInput, PixelSpriteSVG, PixelIcon } from '@shared/components';
import { colors, spacing, PET_SPECIES } from '@shared/constants/theme';
import { useBoarding } from '@features/boarding/hooks/useBoarding';
import { generatePetSprite } from '@shared/utils/sprites';
import type { PetAvatarConfig } from '@shared/types';

interface SearchBoardingScreenProps {
  route: { params: { type: 'offer' | 'request' } };
  navigation: any;
}

export const SearchBoardingScreen: React.FC<SearchBoardingScreenProps> = ({ route, navigation }) => {
  const { type } = route.params;
  const { activeFilter, setFilter, resetFilter } = useBoarding();

  const handleSearch = useCallback(() => {
    setFilter({ type });
    navigation.goBack();
  }, [type, setFilter, navigation]);

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.scrollContent}>
      <PixelText variant="h2" color={colors.brownDark} align="center">
        {type === 'offer' ? '筛选寄养人' : '筛选寄养需求'}
      </PixelText>

      <PixelCard variant="default" style={styles.filterCard}>
        <PixelText variant="h3" color={colors.brownDark}>筛选条件</PixelText>

        <PixelInput
          label="地区"
          placeholder="输入城市或区域"
          value={activeFilter.location}
          onChangeText={(v) => setFilter({ location: v })}
        />

        <PixelText variant="label" color={colors.textSecondary}>宠物类型</PixelText>
        <View style={styles.speciesRow}>
          {PET_SPECIES.slice(0, 6).map((s) => (
            <TouchableOpacity
              key={s.id}
              style={[styles.speciesBtn, activeFilter.species === s.id && styles.speciesBtnActive]}
              onPress={() => setFilter({ species: activeFilter.species === s.id ? '' : s.id })}
            >
              <PixelSpriteSVG
                sprite={generatePetSprite(s.id, { bodyShape: 'normal', color: 'brown', eyes: 'round', ears: 'pointy', tail: 'short', pattern: 'solid', accessory: 'none' } as PetAvatarConfig)}
                size={28}
              />
              <PixelText variant="caption" color={activeFilter.species === s.id ? colors.wood : colors.textMuted}>
                {s.label}
              </PixelText>
            </TouchableOpacity>
          ))}
        </View>

        <PixelText variant="label" color={colors.textSecondary}>体型</PixelText>
        <View style={styles.sizeRow}>
          {(['small', 'medium', 'large'] as const).map((sz) => (
            <TouchableOpacity
              key={sz}
              style={[styles.sizeBtn, activeFilter.size === sz && styles.sizeBtnActive]}
              onPress={() => setFilter({ size: activeFilter.size === sz ? '' : sz })}
            >
              <PixelText variant="body" color={activeFilter.size === sz ? colors.wood : colors.textSecondary}>
                {{ small: '小型', medium: '中型', large: '大型' }[sz]}
              </PixelText>
            </TouchableOpacity>
          ))}
        </View>

        <PixelText variant="label" color={colors.textSecondary}>最低评分</PixelText>
        <View style={styles.ratingRow}>
          {[1, 2, 3, 4, 5].map((r) => (
            <TouchableOpacity
              key={r}
              style={[styles.ratingBtn, activeFilter.minRating >= r && styles.ratingBtnActive]}
              onPress={() => setFilter({ minRating: activeFilter.minRating === r ? 0 : r })}
            >
              <PixelIcon name="star" size={16} />
              <PixelText variant="caption" color={colors.textMuted}>{r}+</PixelText>
            </TouchableOpacity>
          ))}
        </View>

        <PixelText variant="label" color={colors.textSecondary}>其他</PixelText>
        <View style={styles.checkOptions}>
          <TouchableOpacity
            style={[styles.checkOption, activeFilter.hasExperience && styles.checkOptionActive]}
            onPress={() => setFilter({ hasExperience: !activeFilter.hasExperience })}
          >
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
              <PixelIcon name={activeFilter.hasExperience ? 'check' : 'close'} size={14} />
              <PixelText variant="body" color={activeFilter.hasExperience ? colors.textInverse : colors.textSecondary}>
                有养宠经验
              </PixelText>
            </View>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.checkOption, activeFilter.hasYard && styles.checkOptionActive]}
            onPress={() => setFilter({ hasYard: !activeFilter.hasYard })}
          >
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
              <PixelIcon name={activeFilter.hasYard ? 'check' : 'close'} size={14} />
              <PixelText variant="body" color={activeFilter.hasYard ? colors.textInverse : colors.textSecondary}>
                有院子/阳台
              </PixelText>
            </View>
          </TouchableOpacity>
        </View>

        <View style={styles.searchActions}>
          <PixelButton variant="outline" size="md" title="重置" onPress={resetFilter} />
          <PixelButton variant="primary" size="lg" title="搜索" onPress={handleSearch} />
        </View>
      </PixelCard>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.cream },
  scrollContent: { padding: spacing.md, gap: spacing.md, paddingBottom: 40 },
  filterCard: { padding: spacing.md, gap: spacing.md },
  speciesRow: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  speciesBtn: {
    alignItems: 'center',
    padding: spacing.xs,
    borderWidth: 2,
    borderColor: colors.border,
    borderRadius: 8,
    width: 56,
  },
  speciesBtnActive: { borderColor: colors.wood, backgroundColor: colors.creamDark },
  sizeRow: { flexDirection: 'row', gap: spacing.sm },
  sizeBtn: {
    flex: 1,
    paddingVertical: spacing.sm,
    borderWidth: 2,
    borderColor: colors.border,
    borderRadius: 8,
    alignItems: 'center',
  },
  sizeBtnActive: { borderColor: colors.wood, backgroundColor: colors.creamDark },
  ratingRow: { flexDirection: 'row', gap: spacing.sm },
  ratingBtn: {
    flex: 1,
    alignItems: 'center',
    padding: spacing.xs,
    borderWidth: 2,
    borderColor: colors.border,
    borderRadius: 8,
  },
  ratingBtnActive: { borderColor: colors.warning, backgroundColor: '#FFF8E0' },
  checkOptions: { gap: spacing.sm },
  checkOption: {
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.sm,
    borderWidth: 2,
    borderColor: colors.border,
    borderRadius: 8,
  },
  checkOptionActive: {
    borderColor: colors.wood,
    backgroundColor: colors.wood,
  },
  searchActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: spacing.sm,
    marginTop: spacing.sm,
  },
});
