import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { BoardingHomeScreen } from '@features/boarding/screens/BoardingHomeScreen';
import { CertifyScreen } from '@features/boarding/screens/CertifyScreen';
import { PostBoardingScreen } from '@features/boarding/screens/PostBoardingScreen';
import { SearchBoardingScreen } from '@features/boarding/screens/SearchBoardingScreen';
import { RatingScreen } from '@features/boarding/screens/RatingScreen';
import type { BoardingStackParamList } from '@shared/types';
import { colors } from '@shared/constants/theme';

const Stack = createNativeStackNavigator<BoardingStackParamList>();

export const BoardingStack: React.FC = () => (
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
      name="BoardingHome"
      component={BoardingHomeScreen}
      options={{ headerShown: false }}
    />
    <Stack.Screen
      name="Certify"
      component={CertifyScreen}
      options={{ title: '实名认证' }}
    />
    <Stack.Screen
      name="PostBoarding"
      component={PostBoardingScreen as any}
      options={({ route }) => ({
        title: route.params.type === 'offer' ? '发布寄养供给' : '发布寄养需求',
      })}
    />
    <Stack.Screen
      name="SearchBoarding"
      component={SearchBoardingScreen as any}
      options={({ route }) => ({
        title: route.params.type === 'offer' ? '筛选寄养人' : '筛选需求',
      })}
    />
    <Stack.Screen
      name="Rating"
      component={RatingScreen as any}
      options={{ title: '评价' }}
    />
  </Stack.Navigator>
);
