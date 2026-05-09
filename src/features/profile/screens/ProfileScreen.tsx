import React from 'react';
import { View, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { PixelText, PixelButton, PixelCard, PixelBadge, PixelIcon, PixelSpriteSVG } from '@shared/components';
import type { PixelIconName } from '@shared/components';
import { colors, spacing } from '@shared/constants/theme';
import { useAuthStore, usePetStore } from '@shared/store';
import { generateAvatarSprite } from '@shared/utils/sprites';

interface ProfileScreenProps {
  navigation: any;
}

const MENU_ICONS: Record<string, PixelIconName> = {
  '我的宠物': 'pet',
  '好友列表': 'profile',
  '消息': 'chat',
  '房间装饰': 'settings',
  '寄养记录': 'boarding',
  '我的评价': 'star',
};

export const ProfileScreen: React.FC<ProfileScreenProps> = ({ navigation }) => {
  const user = useAuthStore(s => s.user);
  const logout = useAuthStore(s => s.logout);
  const { pets } = usePetStore();
  const avatarConfig = (user?.avatarConfig as any) || { skinTone: 'warm', eyes: 'round', hair: 'short', hairColor: '#4A3528', outfit: 'casual', accessory: 'none' };

  const menuItems = [
    { icon: MENU_ICONS['我的宠物'], label: '我的宠物', badge: `${pets.length}/3`, onPress: () => {} },
    { icon: MENU_ICONS['好友列表'], label: '好友列表', badge: '3', onPress: () => navigation.navigate('FriendsList') },
    { icon: MENU_ICONS['消息'], label: '消息', badge: '2', onPress: () => navigation.navigate('ChatList') },
    { icon: MENU_ICONS['房间装饰'], label: '房间装饰', onPress: () => {} },
    { icon: MENU_ICONS['寄养记录'], label: '寄养记录', onPress: () => {} },
    { icon: MENU_ICONS['我的评价'], label: '我的评价', badge: '4.8', onPress: () => {} },
  ];

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.scrollContent}>
      {/* Profile Card */}
      <View style={styles.profileCard}>
        <View style={styles.avatarBox}>
          <PixelSpriteSVG sprite={generateAvatarSprite(avatarConfig)} size={52} />
        </View>
        <View style={styles.profileInfo}>
          <PixelText variant="h2" color={colors.brownDark}>
            {user?.nickname || '像素探险家'}
          </PixelText>
          <View style={styles.profileMeta}>
            <PixelBadge label={`Lv.${user?.level || 1}`} variant="info" size="sm" />
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 2 }}>
              <PixelIcon name="coin" size={12} />
              <PixelText variant="caption" color={colors.textSecondary}>
                {user?.coins || 500}
              </PixelText>
            </View>
          </View>
        </View>
        <TouchableOpacity style={styles.editBtn}>
          <PixelText variant="caption" color={colors.wood}>编辑</PixelText>
        </TouchableOpacity>
      </View>

      {/* Stats */}
      <View style={styles.statsRow}>
        {[
          { value: pets.length, label: '宠物' },
          { value: '3', label: '好友' },
          { value: '12', label: '互动' },
          { value: '5', label: '寄养' },
        ].map((stat, i) => (
          <PixelCard key={i} variant="inset" style={styles.statCard}>
            <PixelText variant="h3" color={colors.wood}>{stat.value}</PixelText>
            <PixelText variant="caption" color={colors.textMuted}>{stat.label}</PixelText>
          </PixelCard>
        ))}
      </View>

      {/* Menu */}
      <PixelCard variant="default" style={styles.menuCard}>
        {menuItems.map((item, i) => (
          <TouchableOpacity
            key={i}
            style={[styles.menuItem, i < menuItems.length - 1 && styles.menuItemBorder]}
            onPress={item.onPress}
          >
            <View style={styles.menuLeft}>
              <PixelIcon name={item.icon} size={24} />
              <PixelText variant="body" color={colors.textPrimary}>{item.label}</PixelText>
            </View>
            <View style={styles.menuRight}>
              {item.badge && (
                <PixelText variant="caption" color={colors.textMuted}>{item.badge}</PixelText>
              )}
              <PixelIcon name="arrow-right" size={14} />
            </View>
          </TouchableOpacity>
        ))}
      </PixelCard>

      {/* Logout */}
      <PixelButton
        variant="ghost"
        size="md"
        title="退出登录"
        onPress={logout}
        style={{ marginTop: spacing.md }}
      />
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.cream },
  scrollContent: { padding: spacing.md, gap: spacing.md, paddingBottom: 40 },
  profileCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.md,
    backgroundColor: colors.surface,
    borderWidth: 2,
    borderColor: colors.border,
    borderRadius: 12,
    gap: spacing.md,
  },
  avatarBox: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: colors.creamDark,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: colors.border,
    overflow: 'hidden',
  },
  profileInfo: { flex: 1, gap: 4 },
  profileMeta: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  editBtn: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderWidth: 2,
    borderColor: colors.border,
    borderRadius: 8,
  },
  statsRow: { flexDirection: 'row', gap: spacing.sm },
  statCard: {
    flex: 1,
    alignItems: 'center',
    padding: spacing.sm,
    gap: 2,
  },
  menuCard: { padding: 0, overflow: 'hidden' },
  menuItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: spacing.md,
  },
  menuItemBorder: {
    borderBottomWidth: 1,
    borderBottomColor: colors.borderLight,
  },
  menuLeft: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  menuRight: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
});
