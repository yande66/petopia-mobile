import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { AvatarCreatorScreen } from '@features/auth/screens/AvatarCreatorScreen';
import type { AuthStackParamList } from '@shared/types';
import { colors } from '@shared/constants/theme';

const Stack = createNativeStackNavigator<AuthStackParamList>();

interface AuthNavigatorProps {
  onComplete: () => void;
}

export const AuthNavigator: React.FC<AuthNavigatorProps> = ({ onComplete }) => (
  <Stack.Navigator
    screenOptions={{
      headerShown: false,
      contentStyle: { backgroundColor: colors.cream },
      animation: 'slide_from_right',
    }}
  >
    <Stack.Screen name="AvatarCreator">
      {(props) => <AvatarCreatorScreen onComplete={onComplete} />}
    </Stack.Screen>
  </Stack.Navigator>
);
