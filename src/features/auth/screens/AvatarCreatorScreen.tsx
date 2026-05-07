import React, { useState, useCallback } from 'react';
import { View, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { PixelText, PixelButton, PixelCard, PixelBadge } from '@shared/components';
import { colors, spacing } from '@shared/constants/theme';
import { useAuth } from '@shared/hooks';
import { generateSeed, seededRandom } from '@shared/utils/pixel';
import type { AvatarConfig } from '@shared/types';

const SKIN_TONES = [
  { id: 'fair', label: '白皙', color: '#FFE0C0' },
  { id: 'warm', label: '暖白', color: '#FFD0A8' },
  { id: 'tan', label: '小麦', color: '#D4A070' },
  { id: 'brown', label: '蜜色', color: '#A07050' },
  { id: 'dark', label: '深色', color: '#704030' },
];

const EYES = [
  { id: 'round', label: '圆眼', icon: '◉' },
  { id: 'sparkle', label: '星星眼', icon: '★' },
  { id: 'sleepy', label: '垂眼', icon: '◡' },
  { id: 'big', label: '大眼', icon: '◎' },
  { id: 'pixel', label: '像素眼', icon: '■' },
];

const HAIR_STYLES = [
  { id: 'short', label: '短发' },
  { id: 'long', label: '长发' },
  { id: 'ponytail', label: '马尾' },
  { id: 'bob', label: '波波头' },
  { id: 'messy', label: '乱发' },
];

const OUTFITS = [
  { id: 'casual', label: '休闲' },
  { id: 'hoodie', label: '卫衣' },
  { id: 'dress', label: '裙子' },
  { id: 'overalls', label: '工装' },
  { id: 'pajama', label: '睡衣' },
];

const ACCESSORIES = [
  { id: 'none', label: '无' },
  { id: 'glasses', label: '眼镜' },
  { id: 'hat', label: '帽子' },
  { id: 'ribbon', label: '蝴蝶结' },
  { id: 'headphones', label: '耳机' },
];

const PRESETS: { name: string; config: AvatarConfig }[] = [
  {
    name: '阳光少年',
    config: { skinTone: 'warm', eyes: 'sparkle', hair: 'short', hairColor: '#4A3528', outfit: 'hoodie', accessory: 'none' },
  },
  {
    name: '甜美女孩',
    config: { skinTone: 'fair', eyes: 'big', hair: 'long', hairColor: '#8B4513', outfit: 'dress', accessory: 'ribbon' },
  },
  {
    name: '文艺青年',
    config: { skinTone: 'tan', eyes: 'sleepy', hair: 'messy', hairColor: '#2A2A2A', outfit: 'overalls', accessory: 'glasses' },
  },
  {
    name: '可爱宅人',
    config: { skinTone: 'warm', eyes: 'pixel', hair: 'bob', hairColor: '#6B4F3A', outfit: 'pajama', accessory: 'headphones' },
  },
];

interface AvatarCreatorScreenProps {
  onComplete: () => void;
}

export const AvatarCreatorScreen: React.FC<AvatarCreatorScreenProps> = ({ onComplete }) => {
  const { updateAvatar } = useAuth();
  const [seed, setSeed] = useState(generateSeed());
  const [config, setConfig] = useState<AvatarConfig>({
    skinTone: 'warm',
    eyes: 'round',
    hair: 'short',
    hairColor: '#4A3528',
    outfit: 'casual',
    accessory: 'none',
  });
  const [activeTab, setActiveTab] = useState<keyof AvatarConfig>('skinTone');

  const randomize = useCallback(() => {
    const newSeed = generateSeed();
    setSeed(newSeed);
    const rng = seededRandom(newSeed);
    setConfig({
      skinTone: SKIN_TONES[Math.floor(rng() * SKIN_TONES.length)].id,
      eyes: EYES[Math.floor(rng() * EYES.length)].id,
      hair: HAIR_STYLES[Math.floor(rng() * HAIR_STYLES.length)].id,
      hairColor: `#${Math.floor(rng() * 0xFFFFFF).toString(16).padStart(6, '0')}`,
      outfit: OUTFITS[Math.floor(rng() * OUTFITS.length)].id,
      accessory: ACCESSORIES[Math.floor(rng() * ACCESSORIES.length)].id,
    });
  }, []);

  const applyPreset = useCallback((preset: AvatarConfig) => {
    setConfig(preset);
  }, []);

  const setOption = useCallback(<K extends keyof AvatarConfig>(key: K, value: AvatarConfig[K]) => {
    setConfig(prev => ({ ...prev, [key]: value }));
  }, []);

  const handleSave = useCallback(() => {
    updateAvatar(config);
    onComplete();
  }, [config, updateAvatar, onComplete]);

  const tabs: { key: keyof AvatarConfig; label: string; options: { id: string; label: string; color?: string; icon?: string }[] }[] = [
    { key: 'skinTone', label: '肤色', options: SKIN_TONES },
    { key: 'eyes', label: '眼睛', options: EYES },
    { key: 'hair', label: '发型', options: HAIR_STYLES },
    { key: 'outfit', label: '服装', options: OUTFITS },
    { key: 'accessory', label: '配饰', options: ACCESSORIES },
  ];

  return (
    <View style={styles.container}>
      {/* Preview Area */}
      <View style={styles.previewArea}>
        <PixelText variant="body" color={colors.textMuted} style={styles.seedLabel}>
          种子: {seed}
        </PixelText>

        {/* Simplified pixel avatar preview */}
        <View style={styles.avatarPreview}>
          <View style={[styles.avatarBody, { backgroundColor: SKIN_TONES.find(s => s.id === config.skinTone)?.color || '#FFD0A8' }]}>
            {/* Eyes */}
            <View style={styles.avatarEyes}>
              <View style={[
                styles.eye,
                config.eyes === 'sparkle' && styles.eyeStar,
                config.eyes === 'big' && styles.eyeBig,
                config.eyes === 'pixel' && styles.eyePixel,
              ]} />
              <View style={[
                styles.eye,
                config.eyes === 'sparkle' && styles.eyeStar,
                config.eyes === 'big' && styles.eyeBig,
                config.eyes === 'pixel' && styles.eyePixel,
              ]} />
            </View>
            {/* Accessory */}
            {config.accessory === 'glasses' && <View style={styles.glassesOverlay} />}
            {config.accessory === 'ribbon' && <View style={styles.ribbonOverlay} />}
          </View>
        </View>

        <PixelText variant="h2" color={colors.brownDark} align="center">
          创建你的像素形象
        </PixelText>
      </View>

      {/* Presets */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.presetsRow}>
        {PRESETS.map((preset, i) => (
          <TouchableOpacity key={i} onPress={() => applyPreset(preset.config)} style={styles.presetItem}>
            <PixelCard variant="inset" style={styles.presetCard}>
              <PixelText variant="caption" color={colors.textPrimary}>
                {preset.name}
              </PixelText>
            </PixelCard>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Customization Tabs */}
      <View style={styles.tabsRow}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          {tabs.map((tab) => (
            <TouchableOpacity
              key={tab.key}
              onPress={() => setActiveTab(tab.key)}
              style={[styles.tab, activeTab === tab.key && styles.tabActive]}
            >
              <PixelText
                variant="caption"
                color={activeTab === tab.key ? colors.textInverse : colors.textSecondary}
              >
                {tab.label}
              </PixelText>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {/* Options */}
      <View style={styles.optionsArea}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          {tabs.find(t => t.key === activeTab)?.options.map((opt) => (
            <TouchableOpacity
              key={opt.id}
              onPress={() => setOption(activeTab, opt.id as any)}
              style={[
                styles.optionItem,
                config[activeTab] === opt.id && styles.optionActive,
              ]}
            >
              {opt.color ? (
                <View style={[styles.colorSwatch, { backgroundColor: opt.color }]} />
              ) : null}
              {opt.icon ? (
                <PixelText variant="h2" color={colors.textPrimary}>{opt.icon}</PixelText>
              ) : null}
              <PixelText
                variant="caption"
                color={config[activeTab] === opt.id ? colors.wood : colors.textSecondary}
              >
                {opt.label}
              </PixelText>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {/* Actions */}
      <View style={styles.actions}>
        <PixelButton
          variant="outline"
          size="md"
          title="🎲 随机"
          onPress={randomize}
        />
        <PixelButton
          variant="primary"
          size="lg"
          title="确认进入PETOPIA"
          onPress={handleSave}
          fullWidth
          style={{ flex: 1 }}
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.cream,
  },
  previewArea: {
    alignItems: 'center',
    paddingTop: 40,
    paddingBottom: 16,
    gap: 8,
  },
  seedLabel: {
    opacity: 0.6,
  },
  avatarPreview: {
    width: 120,
    height: 140,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarBody: {
    width: 80,
    height: 100,
    borderWidth: 3,
    borderColor: colors.border,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarEyes: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 10,
  },
  eye: {
    width: 10,
    height: 10,
    backgroundColor: colors.brownDark,
  },
  eyeStar: {
    backgroundColor: 'transparent',
    borderWidth: 0,
  },
  eyeBig: {
    width: 14,
    height: 14,
    borderRadius: 7,
  },
  eyePixel: {
    width: 8,
    height: 8,
  },
  glassesOverlay: {
    position: 'absolute',
    top: 28,
    width: 50,
    height: 16,
    borderWidth: 2,
    borderColor: colors.brownDark,
    borderRadius: 4,
  },
  ribbonOverlay: {
    position: 'absolute',
    top: -4,
    width: 30,
    height: 14,
    backgroundColor: colors.heart,
    borderRadius: 2,
  },
  presetsRow: {
    maxHeight: 60,
    paddingHorizontal: spacing.md,
  },
  presetItem: {
    marginRight: spacing.sm,
  },
  presetCard: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
  },
  tabsRow: {
    paddingHorizontal: spacing.md,
    marginTop: spacing.sm,
  },
  tab: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderBottomWidth: 3,
    borderBottomColor: 'transparent',
    marginRight: spacing.xs,
  },
  tabActive: {
    backgroundColor: colors.wood,
    borderBottomColor: colors.woodDark,
    borderRadius: 4,
  },
  optionsArea: {
    flex: 1,
    paddingHorizontal: spacing.md,
    paddingTop: spacing.md,
  },
  optionItem: {
    width: 72,
    height: 72,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: colors.border,
    borderRadius: 8,
    marginRight: spacing.sm,
    gap: 4,
    backgroundColor: colors.surface,
  },
  optionActive: {
    borderColor: colors.wood,
    backgroundColor: colors.creamDark,
  },
  colorSwatch: {
    width: 24,
    height: 24,
    borderWidth: 1,
    borderColor: colors.border,
  },
  actions: {
    flexDirection: 'row',
    gap: spacing.sm,
    padding: spacing.md,
    paddingBottom: spacing.xl,
    alignItems: 'center',
  },
});
