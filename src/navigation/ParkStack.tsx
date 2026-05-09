import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { ParkScreen } from '@features/park/screens/ParkScreen';
import { BenchChatScreen } from '@features/park/screens/BenchChatScreen';
import { FriendHomeScreen } from '@features/park/screens/FriendHomeScreen';
import type { ParkStackParamList } from '@shared/types';
import { colors } from '@shared/constants/theme';

const Stack = createNativeStackNavigator<ParkStackParamList>();

export const ParkStack: React.FC = () => (
  <Stack.Navigator
    screenOptions={{
      headerStyle: {
        backgroundColor: colors.cream,
      },
      headerTintColor: colors.wood,
      headerTitleStyle: {
        fontFamily: 'Zpix',
        fontSize: 16,
        color: colors.brownDark,
      },
      headerShadowVisible: false,
      contentStyle: { backgroundColor: colors.cream },
      animation: 'slide_from_right',
    }}
  >
    <Stack.Screen
      name="Park"
      component={ParkScreen}
      options={{ headerShown: false }}
    />
    <Stack.Screen
      name="BenchChat"
      component={BenchChatScreen as any}
      options={{ title: '椅 长椅聊天' }}
    />
    <Stack.Screen
      name="FriendHome"
      component={FriendHomeScreen as any}
      options={{ title: '好友家园' }}
    />
  </Stack.Navigator>
);
