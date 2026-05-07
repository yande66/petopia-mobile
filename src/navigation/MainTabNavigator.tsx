import React from 'react';
import { StyleSheet, View } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { HomeStack } from './HomeStack';
import { ParkStack } from './ParkStack';
import { BoardingStack } from './BoardingStack';
import { ProfileStack } from './ProfileStack';
import { PixelText } from '@shared/components';
import { colors, spacing, PIXEL_UNIT } from '@shared/constants/theme';
import type { MainTabParamList } from '@shared/types';

const Tab = createBottomTabNavigator<MainTabParamList>();

const TabIcon: React.FC<{ emoji: string; label: string; focused: boolean }> = ({
  emoji,
  label,
  focused,
}) => (
  <View style={styles.tabIcon}>
    <PixelText variant="h3" color={focused ? colors.wood : colors.warmGray}>
      {emoji}
    </PixelText>
    <PixelText
      variant="caption"
      color={focused ? colors.wood : colors.warmGray}
      style={{ fontSize: 10 }}
    >
      {label}
    </PixelText>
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
          <TabIcon emoji="🏠" label="小屋" focused={focused} />
        ),
      }}
    />
    <Tab.Screen
      name="ParkTab"
      component={ParkStack}
      options={{
        tabBarIcon: ({ focused }) => (
          <TabIcon emoji="🌳" label="公园" focused={focused} />
        ),
      }}
    />
    <Tab.Screen
      name="BoardingTab"
      component={BoardingStack}
      options={{
        tabBarIcon: ({ focused }) => (
          <TabIcon emoji="📋" label="寄养" focused={focused} />
        ),
      }}
    />
    <Tab.Screen
      name="ProfileTab"
      component={ProfileStack}
      options={{
        tabBarIcon: ({ focused }) => (
          <TabIcon emoji="👤" label="我的" focused={focused} />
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
  },
});
