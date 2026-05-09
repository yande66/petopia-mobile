import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { RoomScreen } from '@features/room/screens/RoomScreen';
import { PetCreatorScreen } from '@features/pet/screens/PetCreatorScreen';
import { PetDetailScreen } from '@features/pet/screens/PetDetailScreen';
import { PhotoAlbumScreen } from '@features/pet/screens/PhotoAlbumScreen';
import { RoomDecorScreen } from '@features/room/screens/RoomDecorScreen';
import type { HomeStackParamList } from '@shared/types';
import { colors } from '@shared/constants/theme';

const Stack = createNativeStackNavigator<HomeStackParamList>();

export const HomeStack: React.FC = () => (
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
      name="Room"
      component={RoomScreen}
      options={{ headerShown: false }}
    />
    <Stack.Screen
      name="PetCreator"
      component={PetCreatorScreen}
      options={{ title: '创建宠物' }}
    />
    <Stack.Screen
      name="PetDetail"
      component={PetDetailScreen as any}
      options={{ title: '宠物详情' }}
    />
    <Stack.Screen
      name="PhotoAlbum"
      component={PhotoAlbumScreen as any}
      options={{ title: '照片集' }}
    />
    <Stack.Screen
      name="RoomDecor"
      component={RoomDecorScreen}
      options={{ title: '房间装饰' }}
    />
  </Stack.Navigator>
);
