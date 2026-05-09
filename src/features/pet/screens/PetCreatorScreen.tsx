import React, { useState, useMemo, useEffect } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Dimensions,
} from 'react-native';
import { PixelText, PixelCard, PixelInput, PixelBadge, PixelSpriteSVG } from '@shared/components';
import { colors, PET_SPECIES, PERSONALITY_TYPES } from '@shared/constants/theme';
import { usePetStore } from '@shared/store';
import { generatePetSprite } from '@shared/utils/sprites';
import type { Pet, PetAvatarConfig, PersonalityId } from '@shared/types';

const { height: SCREEN_HEIGHT } = Dimensions.get('window');

const SPECIES_OPTIONS = PET_SPECIES;
const PERSONALITY_OPTIONS = PERSONALITY_TYPES;

const BODY_SHAPES = [
  { id: 'normal', label: '标准' },
  { id: 'chubby', label: '圆润' },
  { id: 'slim', label: '苗条' },
] as const;

const FUR_COLORS: { id: PetAvatarConfig['color']; label: string; swatch: string }[] = [
  { id: 'brown', label: '棕色', swatch: '#C8956E' },
  { id: 'white', label: '白色', swatch: '#F4F0EC' },
  { id: 'black', label: '黑色', swatch: '#4E4E4E' },
  { id: 'orange', label: '橙色', swatch: '#F4A858' },
  { id: 'gray', label: '灰色', swatch: '#B8AFA0' },
  { id: 'golden', label: '金色', swatch: '#ECC878' },
  { id: 'olive', label: '橄榄', swatch: '#A0B078' },
  { id: 'terracotta', label: '陶土', swatch: '#C07050' },
  { id: 'cream', label: '奶油', swatch: '#F5E6CC' },
  { id: 'slate', label: '岩灰', swatch: '#8898A0' },
];

const PATTERNS: { id: PetAvatarConfig['pattern']; label: string }[] = [
  { id: 'solid', label: '纯色' },
  { id: 'spotted', label: '斑点' },
  { id: 'striped', label: '条纹' },
  { id: 'brindle', label: '虎斑' },
  { id: 'merle', label: '云石' },
  { id: 'tuxedo', label: '礼装' },
];

interface PetCreatorScreenProps {
  navigation: any;
}

export const PetCreatorScreen: React.FC<PetCreatorScreenProps> = ({ navigation }) => {
  const { addPet, pets } = usePetStore();
  const [step, setStep] = useState(0);
  const [species, setSpecies] = useState('dog');
  const [name, setName] = useState('');
  const [breed, setBreed] = useState('');
  const [personality, setPersonality] = useState<PersonalityId>('lively');
  const [avatarConfig, setAvatarConfig] = useState<PetAvatarConfig>({
    bodyShape: 'normal',
    color: 'brown',
    eyes: 'round',
    ears: 'pointy',
    tail: 'short',
    pattern: 'solid',
    accessory: 'none',
  });

  const previewSprite = useMemo(
    () => generatePetSprite(species, avatarConfig),
    [species, avatarConfig],
  );

  const updateConfig = (key: keyof PetAvatarConfig, value: string) => {
    setAvatarConfig(prev => ({ ...prev, [key]: value }));
  };

  // Hide parent tab bar while this screen is mounted
  useEffect(() => {
    const parent = navigation.getParent();
    if (parent) {
      parent.setOptions({ tabBarStyle: { display: 'none' } });
      return () => {
        parent.setOptions({ tabBarStyle: undefined });
      };
    }
  }, [navigation]);

  const handleCreate = () => {
    if (!name.trim() || pets.length >= 3) return;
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
      position: { x: 4 + pets.length * 3, y: 5 },
      createdAt: new Date().toISOString(),
    };
    addPet(newPet);
    navigation.goBack();
  };

  const goNext = () => { setStep(s => s + 1); };
  const goPrev = () => { setStep(s => s - 1); };

  return (
    <View style={styles.screen}>
      {/* === STEP INDICATOR (fixed at top) === */}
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
        <View style={styles.stepPage}>
          <PixelText variant="caption" color={colors.textMuted}>
            第{step + 1}步，共4步
          </PixelText>
        </View>
      </View>

      {/* === SCROLLABLE CONTENT === */}
      <ScrollView
        style={styles.content}
        contentContainerStyle={styles.contentInner}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {step === 0 && (
          <View>
            <PixelText variant="h3" color={colors.brownDark} style={styles.sectionTitle}>
              选择物种
            </PixelText>
            <View style={styles.speciesRow}>
              {SPECIES_OPTIONS.map((s) => {
                const sprite = generatePetSprite(s.id, avatarConfig);
                return (
                  <TouchableOpacity
                    key={s.id}
                    style={[styles.speciesCard, species === s.id && styles.speciesCardActive]}
                    onPress={() => setSpecies(s.id)}
                    activeOpacity={0.7}
                  >
                    <PixelSpriteSVG sprite={sprite} size={48} />
                    <PixelText
                      variant="caption"
                      color={species === s.id ? colors.wood : colors.textSecondary}
                      numberOfLines={1}
                    >
                      {s.label}
                    </PixelText>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>
        )}

        {step === 1 && (
          <View>
            <PixelText variant="h3" color={colors.brownDark} style={styles.sectionTitle}>
              外观定制
            </PixelText>

            <PixelCard variant="elevated" style={styles.previewWrap}>
              <PixelSpriteSVG sprite={previewSprite} size={120} />
            </PixelCard>

            <PixelText variant="label" color={colors.textSecondary}>体型</PixelText>
            <View style={styles.optionRow}>
              {BODY_SHAPES.map(opt => (
                <TouchableOpacity
                  key={opt.id}
                  style={[styles.optionChip, avatarConfig.bodyShape === opt.id && styles.optionChipActive]}
                  onPress={() => updateConfig('bodyShape', opt.id)}
                  activeOpacity={0.7}
                >
                  <PixelText variant="caption" color={avatarConfig.bodyShape === opt.id ? colors.wood : colors.textSecondary}>
                    {opt.label}
                  </PixelText>
                </TouchableOpacity>
              ))}
            </View>

            <PixelText variant="label" color={colors.textSecondary}>毛色</PixelText>
            <View style={styles.optionRow}>
              {FUR_COLORS.map(c => (
                <TouchableOpacity
                  key={c.id}
                  style={[styles.colorChip, avatarConfig.color === c.id && styles.colorChipActive]}
                  onPress={() => updateConfig('color', c.id)}
                  activeOpacity={0.7}
                >
                  <View style={[styles.colorSwatch, { backgroundColor: c.swatch }]} />
                  <PixelText variant="caption" color={colors.textSecondary}>{c.label}</PixelText>
                </TouchableOpacity>
              ))}
            </View>

            <PixelText variant="label" color={colors.textSecondary}>花纹</PixelText>
            <View style={styles.optionRow}>
              {PATTERNS.map(p => (
                <TouchableOpacity
                  key={p.id}
                  style={[styles.optionChip, avatarConfig.pattern === p.id && styles.optionChipActive]}
                  onPress={() => updateConfig('pattern', p.id)}
                  activeOpacity={0.7}
                >
                  <PixelText variant="caption" color={avatarConfig.pattern === p.id ? colors.wood : colors.textSecondary}>
                    {p.label}
                  </PixelText>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        )}

        {step === 2 && (
          <View>
            <PixelText variant="h3" color={colors.brownDark} style={styles.sectionTitle}>
              设定性格
            </PixelText>
            <PixelText variant="body" color={colors.textSecondary} style={styles.sectionSubtitle}>
              性格影响宠物的日常行为模式
            </PixelText>

            <PixelCard variant="elevated" style={styles.previewWrap}>
              <PixelSpriteSVG sprite={previewSprite} size={80} />
              <PixelBadge
                label={PERSONALITY_TYPES.find(p => p.id === personality)?.label || ''}
                variant="heart"
                size="sm"
              />
            </PixelCard>

            <View style={styles.personalityGrid}>
              {PERSONALITY_OPTIONS.map((p) => (
                <TouchableOpacity
                  key={p.id}
                  style={[
                    styles.personalityCard,
                    personality === p.id && { borderColor: p.color, backgroundColor: p.color + '20' },
                  ]}
                  onPress={() => setPersonality(p.id)}
                  activeOpacity={0.7}
                >
                  <PixelBadge label={p.label} variant="heart" size="sm" />
                  <PixelText variant="body" color={colors.textPrimary}>{p.label}</PixelText>
                  <PixelText variant="caption" color={colors.textMuted} numberOfLines={2}>
                    {Object.entries(p.traits).filter(([_, v]) => Number(v) > 0).map(([k]) => {
                      const labels: Record<string, string> = { play: '爱玩', social: '社交', sleep: '爱睡', explore: '好奇', eat: '贪吃', hide: '胆小' };
                      return labels[k] || k;
                    }).join('·')}
                  </PixelText>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        )}

        {step === 3 && (
          <View>
            <PixelText variant="h3" color={colors.brownDark} style={styles.sectionTitle}>
              基本信息
            </PixelText>

            <PixelCard variant="elevated" style={styles.previewWrap}>
              <PixelSpriteSVG sprite={previewSprite} size={100} />
              <PixelText variant="md" color={colors.brownDark}>
                {name.trim() ? name : '未命名'}
              </PixelText>
              <PixelText variant="caption" color={colors.textMuted}>
                {SPECIES_OPTIONS.find(s => s.id === species)?.label} · {PERSONALITY_TYPES.find(p => p.id === personality)?.label}
              </PixelText>
            </PixelCard>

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

            {/* Spacer so content doesn't feel cramped above the nav */}
            <View style={{ height: 20 }} />
          </View>
        )}

        {/* === NAVIGATION BUTTONS (inside scroll, always reachable) === */}
        <View style={styles.navRow}>
          {step > 0 ? (
            <TouchableOpacity activeOpacity={0.7} onPress={goPrev} style={styles.navBtn}>
              <PixelText variant="body" color="#D4C0A0">上一步</PixelText>
            </TouchableOpacity>
          ) : (
            <View style={styles.navSpacer} />
          )}
          {step < 3 ? (
            <TouchableOpacity
              activeOpacity={0.7}
              onPress={goNext}
              style={[styles.navBtn, styles.navBtnPrimary]}
            >
              <PixelText variant="body" color="#FFF8E7">下一步</PixelText>
            </TouchableOpacity>
          ) : (
            <TouchableOpacity
              activeOpacity={0.7}
              onPress={handleCreate}
              disabled={!name.trim()}
              style={[styles.navBtn, styles.navBtnPrimary, !name.trim() && styles.navBtnDisabled]}
            >
              <PixelText variant="body" color={!name.trim() ? '#6a5a4a' : '#FFF8E7'}>
                完成创建
              </PixelText>
            </TouchableOpacity>
          )}
        </View>

        {/* Bottom safe area spacer */}
        <View style={{ height: 40 }} />
      </ScrollView>
    </View>
  );
};

const NAV_BAR_H = 56;   // Approximate native stack header height
const STEPS_H = 68;     // Step indicator height
const MIN_CONTENT = SCREEN_HEIGHT - NAV_BAR_H - STEPS_H;

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.cream,
  },
  // ── Step indicator (fixed above scroll) ──
  steps: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    paddingHorizontal: 16,
    backgroundColor: colors.cream,
  },
  stepPage: {
    width: '100%',
    alignItems: 'center',
    marginTop: 2,
  },
  stepDot: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: colors.borderLight,
    justifyContent: 'center',
    alignItems: 'center',
  },
  stepDotActive: {
    backgroundColor: colors.wood,
  },
  stepLine: {
    width: 18,
    height: 2,
    backgroundColor: colors.borderLight,
  },
  stepLineActive: {
    backgroundColor: colors.wood,
  },
  // ── Scroll area ──
  content: {
    flex: 1,
  },
  contentInner: {
    paddingHorizontal: 16,
    minHeight: MIN_CONTENT,
  },
  sectionTitle: {
    textAlign: 'center',
    marginBottom: 12,
  },
  sectionSubtitle: {
    textAlign: 'center',
    marginBottom: 8,
  },
  // ── Species (horizontal scroll row) ──
  speciesRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    flexWrap: 'wrap',
    paddingVertical: 8,
  },
  speciesCard: {
    width: 86,
    height: 96,
    borderWidth: 2,
    borderColor: colors.border,
    borderRadius: 8,
    backgroundColor: colors.surface,
    justifyContent: 'center',
    alignItems: 'center',
    paddingTop: 4,
    paddingHorizontal: 2,
    marginHorizontal: 3,
    marginBottom: 8,
  },
  speciesCardActive: {
    borderColor: colors.wood,
    backgroundColor: colors.creamDark,
  },
  // ── Preview ──
  previewWrap: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
    minHeight: 140,
    marginBottom: 12,
  },
  // ── Option chips ──
  optionRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 10,
  },
  optionChip: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderWidth: 2,
    borderColor: colors.border,
    borderRadius: 6,
    backgroundColor: colors.surface,
    marginRight: 6,
    marginBottom: 6,
  },
  optionChipActive: {
    borderColor: colors.wood,
    backgroundColor: colors.creamDark,
  },
  colorChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderWidth: 2,
    borderColor: colors.border,
    borderRadius: 6,
    backgroundColor: colors.surface,
    marginRight: 6,
    marginBottom: 6,
  },
  colorChipActive: {
    borderColor: colors.wood,
    backgroundColor: colors.creamDark,
  },
  colorSwatch: {
    width: 14,
    height: 14,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 2,
    marginRight: 4,
  },
  // ── Personality ──
  personalityGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    paddingVertical: 8,
  },
  personalityCard: {
    width: 140,
    padding: 14,
    borderWidth: 2,
    borderColor: colors.border,
    borderRadius: 8,
    backgroundColor: colors.surface,
    alignItems: 'center',
    margin: 4,
  },
  // ── Navigation buttons (inside scroll) ──
  navRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
  },
  navSpacer: {
    width: 130,
  },
  navBtn: {
    width: 130,
    paddingVertical: 14,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: '#5a4a30',
    backgroundColor: '#4a3a2a',
    justifyContent: 'center',
    alignItems: 'center',
    minHeight: 48,
  },
  navBtnPrimary: {
    backgroundColor: '#8a6a4a',
    borderColor: '#a08060',
  },
  navBtnDisabled: {
    backgroundColor: '#3a3028',
    borderColor: '#4a4038',
    opacity: 0.4,
  },
});
