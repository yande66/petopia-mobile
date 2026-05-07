import React, { useState } from 'react';
import { View, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { PixelText, PixelButton, PixelCard, PixelBadge } from '@shared/components';
import { colors, spacing } from '@shared/constants/theme';

// Mock park pets from other players
const MOCK_PARK_PETS = [
  { id: 'pp1', name: '小布丁', species: 'cat', owner: '猫控少女', mood: 'happy' },
  { id: 'pp2', name: '旺财', species: 'dog', owner: '遛狗达人', mood: 'playful' },
  { id: 'pp3', name: '汤圆', species: 'rabbit', owner: '软萌兔兔', mood: 'sleepy' },
  { id: 'pp4', name: '饭团', species: 'hamster', owner: '仓鼠乐园', mood: 'curious' },
];

const MOCK_BENCH_USERS = [
  { id: 'bu1', name: '猫控少女', avatar: '👩' },
  { id: 'bu2', name: '遛狗达人', avatar: '👨' },
];

interface ParkScreenProps {
  navigation: any;
}

export const ParkScreen: React.FC<ParkScreenProps> = ({ navigation }) => {
  const [selectedPet, setSelectedPet] = useState<string | null>(null);

  return (
    <View style={styles.container}>
      {/* Park header */}
      <View style={styles.header}>
        <PixelText variant="h2" color={colors.brownDark}>
          🌳 中央公园
        </PixelText>
        <PixelText variant="caption" color={colors.textSecondary}>
          在线宠物: {MOCK_PARK_PETS.length} · 长椅: {MOCK_BENCH_USERS.length}人
        </PixelText>
      </View>

      {/* Park scene */}
      <View style={styles.parkScene}>
        {/* Sky */}
        <View style={styles.skyArea}>
          <PixelText variant="h2">☁️    ☀️    ☁️</PixelText>
        </View>

        {/* Trees */}
        <View style={styles.treesRow}>
          <PixelText variant="h1">🌳</PixelText>
          <PixelText variant="h1" style={{ marginTop: -20 }}>🌲</PixelText>
          <PixelText variant="h1">🌳</PixelText>
        </View>

        {/* Park pets */}
        <View style={styles.parkPetsArea}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.petsScroll}>
            {MOCK_PARK_PETS.map((pp) => (
              <TouchableOpacity
                key={pp.id}
                style={[styles.parkPet, selectedPet === pp.id && styles.parkPetSelected]}
                onPress={() => setSelectedPet(selectedPet === pp.id ? null : pp.id)}
              >
                <PixelText variant="h2">
                  {pp.species === 'dog' ? '🐕' : pp.species === 'cat' ? '🐈' : pp.species === 'rabbit' ? '🐇' : '🐹'}
                </PixelText>
                <PixelText variant="caption" color={colors.textPrimary}>{pp.name}</PixelText>
                <PixelText variant="caption" color={colors.textMuted}>{pp.owner}</PixelText>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {/* Ground */}
        <View style={styles.groundArea}>
          {/* Bench area */}
          <View style={styles.benchArea}>
            <PixelCard variant="elevated" style={styles.benchCard}>
              <PixelText variant="h3" color={colors.brownDark}>
                🪑 公园长椅
              </PixelText>
              <View style={styles.benchUsers}>
                {MOCK_BENCH_USERS.map((bu) => (
                  <View key={bu.id} style={styles.benchUser}>
                    <PixelText variant="h2">{bu.avatar}</PixelText>
                    <PixelText variant="caption" color={colors.textSecondary}>{bu.name}</PixelText>
                    <PixelBadge label="在线" variant="success" size="sm" />
                  </View>
                ))}
                <TouchableOpacity style={styles.sitButton}>
                  <PixelText variant="body" color={colors.wood}>🪑 坐下聊天</PixelText>
                </TouchableOpacity>
              </View>
            </PixelCard>
          </View>
        </View>
      </View>

      {/* Interaction panel (shown when a pet is selected) */}
      {selectedPet && (
        <View style={styles.interactionPanel}>
          <PixelText variant="body" color={colors.wood}>
            与 {MOCK_PARK_PETS.find(p => p.id === selectedPet)?.name} 互动
          </PixelText>
          <View style={styles.interactionsRow}>
            {[
              { emoji: '🍖', label: '喂食' },
              { emoji: '❤️', label: '点赞' },
              { emoji: '🖼️', label: '照片' },
              { emoji: '💌', label: '邀请' },
            ].map((action, i) => (
              <TouchableOpacity key={i} style={styles.interactionBtn}>
                <PixelText variant="h2">{action.emoji}</PixelText>
                <PixelText variant="caption" color={colors.textSecondary}>{action.label}</PixelText>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.cream },
  header: {
    paddingHorizontal: spacing.md,
    paddingTop: spacing.sm,
    paddingBottom: spacing.xs,
    gap: 2,
  },
  parkScene: {
    flex: 1,
    marginHorizontal: spacing.md,
    borderWidth: 3,
    borderColor: colors.woodDark,
    borderRadius: 4,
    overflow: 'hidden',
  },
  skyArea: {
    flex: 1,
    backgroundColor: colors.skyLight,
    justifyContent: 'center',
    alignItems: 'center',
  },
  treesRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'flex-end',
    paddingHorizontal: spacing.lg,
    marginTop: -40,
  },
  parkPetsArea: {
    paddingVertical: spacing.sm,
    backgroundColor: colors.grassLight + '40',
  },
  petsScroll: {
    paddingHorizontal: spacing.md,
    gap: spacing.md,
  },
  parkPet: {
    alignItems: 'center',
    gap: 2,
    padding: spacing.sm,
    borderWidth: 2,
    borderColor: 'transparent',
    borderRadius: 8,
    marginRight: spacing.sm,
  },
  parkPetSelected: {
    borderColor: colors.wood,
    backgroundColor: colors.creamDark,
  },
  groundArea: {
    flex: 1.5,
    backgroundColor: colors.grass + '30',
    justifyContent: 'flex-end',
    paddingBottom: spacing.sm,
  },
  benchArea: {
    paddingHorizontal: spacing.md,
    paddingBottom: spacing.sm,
  },
  benchCard: {
    padding: spacing.md,
  },
  benchUsers: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    marginTop: spacing.sm,
  },
  benchUser: {
    alignItems: 'center',
    gap: 2,
  },
  sitButton: {
    marginLeft: 'auto',
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderWidth: 2,
    borderColor: colors.wood,
    borderRadius: 8,
  },
  interactionPanel: {
    padding: spacing.md,
    borderTopWidth: 3,
    borderTopColor: colors.wood,
    backgroundColor: colors.surface,
    gap: spacing.sm,
  },
  interactionsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  interactionBtn: {
    alignItems: 'center',
    gap: 4,
    padding: spacing.sm,
  },
});
