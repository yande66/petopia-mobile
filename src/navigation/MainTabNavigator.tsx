import React from 'react';
import { StyleSheet, View } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { HomeStack } from './HomeStack';
import { ParkStack } from './ParkStack';
import { BoardingStack } from './BoardingStack';
import { ProfileStack } from './ProfileStack';
import { PixelText, PixelIcon } from '@shared/components';
import type { PixelIconName } from '@shared/components';
import { colors, spacing, PIXEL_UNIT } from '@shared/constants/theme';
import type { MainTabParamList } from '@shared/types';

const Tab = createBottomTabNavigator<MainTabParamList>();

const TAB_ICONS: Record<string, { icon: PixelIconName; label: string }> = {
  HomeTab: { icon: 'home', label: '小屋' },
  ParkTab: { icon: 'park', label: '公园' },
  BoardingTab: { icon: 'boarding', label: '寄养' },
  ProfileTab: { icon: 'profile', label: '我的' },
};

const TabIcon: React.FC<{ icon: PixelIconName; label: string; focused: boolean }> = ({
  icon,
  label,
  focused,
}) => (
  <View style={[styles.tabIcon, focused && styles.tabIconActive]}>
    <PixelIcon name={icon} size={32} />
    <PixelText
      variant="caption"
      color={focused ? colors.wood : colors.warmGray}
      style={{ fontSize: 9, marginTop: 2 }}
    >
      {label}
    </PixelText>
    {focused && <View style={styles.activeDot} />}
  </View>
);

export const MainTabNavigator: React.FC = () => (
  <Tab.Navigator
    screenOptions={{
      headerShown: false,
      tabBarStyle: styles.tabBar,
      tabBarShowLabel: false,
      tabBarActiveTintColor: colors.wood,
      tabBarInactiveTintColor: colors.warmGray,
    }}
  >
    <Tab.Screen
      name="HomeTab"
      component={HomeStack}
      options={{
        tabBarIcon: ({ focused }) => (
          <TabIcon icon="home" label="小屋" focused={focused} />
        ),
      }}
    />
    <Tab.Screen
      name="ParkTab"
      component={ParkStack}
      options={{
        tabBarIcon: ({ focused }) => (
          <TabIcon icon="park" label="公园" focused={focused} />
        ),
      }}
    />
    <Tab.Screen
      name="BoardingTab"
      component={BoardingStack}
      options={{
        tabBarIcon: ({ focused }) => (
          <TabIcon icon="boarding" label="寄养" focused={focused} />
        ),
      }}
    />
    <Tab.Screen
      name="ProfileTab"
      component={ProfileStack}
      options={{
        tabBarIcon: ({ focused }) => (
          <TabIcon icon="profile" label="我的" focused={focused} />
        ),
      }}
    />
  </Tab.Navigator>
);

const styles = StyleSheet.create({
  tabBar: {
    backgroundColor: colors.surface,
    borderTopWidth: 3,
    borderTopColor: colors.border,
    height: 72,
    paddingBottom: spacing.sm,
    paddingTop: spacing.xs,
    // Pixel-art shadow instead of blur
    shadowColor: colors.shadow,
    shadowOffset: { width: 0, height: -PIXEL_UNIT },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 8,
  },
  tabIcon: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
    width: 48,
    height: 48,
    borderRadius: 4,
    paddingTop: 2,
  },
  tabIconActive: {
    backgroundColor: colors.creamDark,
  },
  activeDot: {
    width: 6,
    height: 6,
    backgroundColor: colors.wood,
    marginTop: 2,
  },
});
