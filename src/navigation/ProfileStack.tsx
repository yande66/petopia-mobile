import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { ProfileScreen } from '@features/profile/screens/ProfileScreen';
import { FriendsListScreen } from '@features/profile/screens/FriendsListScreen';
import { ChatListScreen } from '@features/chat/screens/ChatListScreen';
import { ChatScreen } from '@features/chat/screens/ChatScreen';
import type { ProfileStackParamList } from '@shared/types';
import { colors } from '@shared/constants/theme';

const Stack = createNativeStackNavigator<ProfileStackParamList>();

export const ProfileStack: React.FC = () => (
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
      name="Profile"
      component={ProfileScreen}
      options={{ headerShown: false }}
    />
    <Stack.Screen
      name="FriendsList"
      component={FriendsListScreen}
      options={{ title: '好友列表' }}
    />
    <Stack.Screen
      name="ChatList"
      component={ChatListScreen}
      options={{ title: '消息' }}
    />
    <Stack.Screen
      name="Chat"
      component={ChatScreen as any}
      options={({ route }) => ({
        title: route.params.nickname,
      })}
    />
  </Stack.Navigator>
);
