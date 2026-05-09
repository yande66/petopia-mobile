import React from 'react';
import { View, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { PixelText, PixelButton, PixelCard, PixelBadge, PixelIcon, PixelSpriteSVG } from '@shared/components';
import { colors, spacing, ROOM_ITEMS } from '@shared/constants/theme';
import { useRoomStore } from '@shared/store';
import { generateFurnitureSprite } from '@shared/utils/sprites';

interface RoomDecorScreenProps {
  navigation: any;
}

export const RoomDecorScreen: React.FC<RoomDecorScreenProps> = ({ navigation }) => {
  const { wallpaper, floor, setWallpaper, setFloor } = useRoomStore();

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.scrollContent}>
      {/* Wallpaper */}
      <PixelText variant="h2" color={colors.brownDark}>墙壁</PixelText>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.horizontalScroll}>
        {ROOM_ITEMS.wallpaper.map((item) => (
          <TouchableOpacity
            key={item.id}
            style={[styles.decorCard, wallpaper === item.id && styles.decorCardActive]}
            onPress={() => setWallpaper(item.id)}
          >
            <View style={[styles.wallPreview, { backgroundColor: item.id.includes('floral') ? '#FFF0F0' : item.id.includes('wood') ? '#C4956A' : item.id.includes('sky') ? '#87CEEB' : item.id.includes('stripe') ? '#F0F0E8' : '#FFF8E7' }]} />
            <PixelText variant="caption" color={colors.textSecondary}>{item.label}</PixelText>
            {item.cost > 0 && (
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 2 }}>
                <PixelIcon name="coin" size={10} />
                <PixelText variant="caption" color={colors.textMuted}>{item.cost}</PixelText>
              </View>
            )}
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Floor */}
      <PixelText variant="h2" color={colors.brownDark}>地板</PixelText>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.horizontalScroll}>
        {ROOM_ITEMS.floor.map((item) => (
          <TouchableOpacity
            key={item.id}
            style={[styles.decorCard, floor === item.id && styles.decorCardActive]}
            onPress={() => setFloor(item.id)}
          >
            <View style={[styles.floorPreview, { backgroundColor: item.id.includes('wood') ? '#C4956A' : item.id.includes('tile') ? '#E8E0D0' : item.id.includes('grass') ? '#7EC850' : '#E8D5B0' }]} />
            <PixelText variant="caption" color={colors.textSecondary}>{item.label}</PixelText>
            {item.cost > 0 && (
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 2 }}>
                <PixelIcon name="coin" size={10} />
                <PixelText variant="caption" color={colors.textMuted}>{item.cost}</PixelText>
              </View>
            )}
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Furniture */}
      <PixelText variant="h2" color={colors.brownDark}>家具</PixelText>
      <View style={styles.itemGrid}>
        {ROOM_ITEMS.furniture.map((item) => {
          const furnSprite = generateFurnitureSprite(item.id);
          return (
            <TouchableOpacity key={item.id} style={styles.shopItem}>
              {furnSprite ? (
                <PixelSpriteSVG sprite={furnSprite} size={36} />
              ) : (
                <PixelIcon name="home" size={28} />
              )}
              <PixelText variant="caption" color={colors.textSecondary}>{item.label}</PixelText>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 2 }}>
                <PixelIcon name="coin" size={10} />
                <PixelText variant="caption" color={colors.textMuted}>{item.cost}</PixelText>
              </View>
            </TouchableOpacity>
          );
        })}
      </View>

      {/* Decor */}
      <PixelText variant="h2" color={colors.brownDark}>装饰</PixelText>
      <View style={styles.itemGrid}>
        {ROOM_ITEMS.decor.map((item) => {
          const furnSprite = generateFurnitureSprite(item.id);
          return (
            <TouchableOpacity key={item.id} style={styles.shopItem}>
              {furnSprite ? (
                <PixelSpriteSVG sprite={furnSprite} size={36} />
              ) : (
                <PixelIcon name="star" size={28} />
              )}
              <PixelText variant="caption" color={colors.textSecondary}>{item.label}</PixelText>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 2 }}>
                <PixelIcon name="coin" size={10} />
                <PixelText variant="caption" color={colors.textMuted}>{item.cost}</PixelText>
              </View>
            </TouchableOpacity>
          );
        })}
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.cream },
  scrollContent: { padding: spacing.md, gap: spacing.md, paddingBottom: 40 },
  horizontalScroll: { marginBottom: spacing.sm },
  decorCard: {
    width: 100,
    padding: spacing.sm,
    borderWidth: 2,
    borderColor: colors.border,
    borderRadius: 8,
    backgroundColor: colors.surface,
    marginRight: spacing.sm,
    alignItems: 'center',
    gap: 4,
  },
  decorCardActive: {
    borderColor: colors.wood,
    backgroundColor: colors.creamDark,
  },
  wallPreview: {
    width: 60,
    height: 40,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 2,
  },
  floorPreview: {
    width: 60,
    height: 40,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 2,
  },
  itemGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  shopItem: {
    width: '30%',
    padding: spacing.sm,
    borderWidth: 2,
    borderColor: colors.border,
    borderRadius: 8,
    backgroundColor: colors.surface,
    alignItems: 'center',
    gap: 4,
  },
});
