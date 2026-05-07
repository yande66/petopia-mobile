import React, { useState } from 'react';
import { View, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { PixelText, PixelButton, PixelCard, PixelInput, PixelBadge } from '@shared/components';
import { colors, spacing, PET_SPECIES } from '@shared/constants/theme';

interface SearchBoardingScreenProps {
  route: { params: { type: 'offer' | 'request' } };
  navigation: any;
}

export const SearchBoardingScreen: React.FC<SearchBoardingScreenProps> = ({ route, navigation }) => {
  const { type } = route.params;
  const [species, setSpecies] = useState('');
  const [location, setLocation] = useState('');
  const [size, setSize] = useState('');
  const [minRating, setMinRating] = useState(0);
  const [hasExperience, setHasExperience] = useState(false);
  const [hasYard, setHasYard] = useState(false);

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
          value={location}
          onChangeText={setLocation}
        />

        <PixelText variant="label" color={colors.textSecondary}>宠物类型</PixelText>
        <View style={styles.speciesRow}>
          {PET_SPECIES.slice(0, 6).map((s) => (
            <TouchableOpacity
              key={s.id}
              style={[styles.speciesBtn, species === s.id && styles.speciesBtnActive]}
              onPress={() => setSpecies(species === s.id ? '' : s.id)}
            >
              <PixelText variant="body">{s.emoji}</PixelText>
              <PixelText variant="caption" color={species === s.id ? colors.wood : colors.textMuted}>
                {s.label}
              </PixelText>
            </TouchableOpacity>
          ))}
        </View>

        <PixelText variant="label" color={colors.textSecondary}>体型</PixelText>
        <View style={styles.sizeRow}>
          {['small', 'medium', 'large'].map((sz) => (
            <TouchableOpacity
              key={sz}
              style={[styles.sizeBtn, size === sz && styles.sizeBtnActive]}
              onPress={() => setSize(size === sz ? '' : sz)}
            >
              <PixelText variant="body" color={size === sz ? colors.wood : colors.textSecondary}>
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
              style={[styles.ratingBtn, minRating >= r && styles.ratingBtnActive]}
              onPress={() => setMinRating(minRating === r ? 0 : r)}
            >
              <PixelText variant="body" color={minRating >= r ? colors.warning : colors.textMuted}>
                {'⭐'}
              </PixelText>
              <PixelText variant="caption" color={colors.textMuted}>{r}+</PixelText>
            </TouchableOpacity>
          ))}
        </View>

        <PixelText variant="label" color={colors.textSecondary}>其他</PixelText>
        {[
          { key: 'hasExperience', label: '有养宠经验', value: hasExperience, setter: setHasExperience },
          { key: 'hasYard', label: '有院子/阳台', value: hasYard, setter: setHasYard },
        ].map((opt) => (
          <TouchableOpacity
            key={opt.key}
            style={[styles.checkOption, opt.value && styles.checkOptionActive]}
            onPress={() => opt.setter(!opt.value)}
          >
            <PixelText variant="body" color={opt.value ? colors.textInverse : colors.textSecondary}>
              {opt.value ? '☑' : '☐'} {opt.label}
            </PixelText>
          </TouchableOpacity>
        ))}

        <PixelButton variant="primary" size="lg" title="搜索" onPress={() => {}} fullWidth />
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
});
