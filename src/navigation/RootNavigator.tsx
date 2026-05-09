import React, { useState, useCallback } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { OnboardingNavigator } from './OnboardingNavigator';
import { AuthNavigator } from './AuthNavigator';
import { MainTabNavigator } from './MainTabNavigator';
import { useAuthStore } from '@shared/store';
import { colors } from '@shared/constants/theme';

type AppPhase = 'onboarding' | 'avatar' | 'main';

export const RootNavigator: React.FC = () => {
  const [phase, setPhase] = useState<AppPhase>('onboarding');
  const setOnboarded = useAuthStore(s => s.setOnboarded);

  const handleOnboardingComplete = useCallback(() => {
    setOnboarded(true);
    setPhase('avatar');
  }, [setOnboarded]);

  const handleAvatarComplete = useCallback(() => {
    setPhase('main');
  }, []);

  return (
    <NavigationContainer
      theme={{
        dark: false,
        colors: {
          primary: colors.wood,
          background: colors.cream,
          card: colors.surface,
          text: colors.textPrimary,
          border: colors.border,
          notification: colors.heart,
        },
        fonts: {
          regular: { fontFamily: 'Zpix', fontWeight: '400' as const },
          medium: { fontFamily: 'Zpix', fontWeight: '500' as const },
          bold: { fontFamily: 'Zpix', fontWeight: '700' as const },
          heavy: { fontFamily: 'Zpix', fontWeight: '900' as const },
        },
      }}
    >
      {phase === 'onboarding' ? (
        <OnboardingNavigator onComplete={handleOnboardingComplete} />
      ) : phase === 'avatar' ? (
        <AuthNavigator onComplete={handleAvatarComplete} />
      ) : (
        <MainTabNavigator />
      )}
    </NavigationContainer>
  );
};
