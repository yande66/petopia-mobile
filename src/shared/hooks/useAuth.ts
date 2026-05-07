import { useCallback } from 'react';
import { useAuthStore } from '@shared/store';
import { supabase } from '@shared/utils/supabase';
import type { AvatarConfig } from '@shared/types';

export function useAuth() {
  const {
    isAuthenticated,
    isOnboarded,
    user,
    token,
    login: storeLogin,
    logout: storeLogout,
    setOnboarded,
    updateAvatar,
  } = useAuthStore();

  const signIn = useCallback(async (email: string, password: string) => {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    if (error) throw error;
    return data;
  }, []);

  const signUp = useCallback(async (
    email: string,
    password: string,
    nickname: string,
    avatarConfig: AvatarConfig,
  ) => {
    const { data: authData, error: authError } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { nickname, avatar_config: avatarConfig },
      },
    });
    if (authError) throw authError;

    if (authData.user) {
      const profile = {
        id: authData.user.id,
        userId: authData.user.id,
        nickname,
        avatarSeed: Math.floor(Math.random() * 2147483647),
        avatarConfig,
        level: 1,
        coins: 500,
        createdAt: new Date().toISOString(),
      };

      const { error: profileError } = await supabase
        .from('profiles')
        .insert(profile);

      if (profileError) throw profileError;

      storeLogin(profile, authData.session?.access_token || '');
    }
  }, [storeLogin]);

  const signOut = useCallback(async () => {
    await supabase.auth.signOut();
    storeLogout();
  }, [storeLogout]);

  const completeOnboarding = useCallback(() => {
    setOnboarded(true);
  }, [setOnboarded]);

  return {
    isAuthenticated,
    isOnboarded,
    user,
    token,
    signIn,
    signUp,
    signOut,
    completeOnboarding,
    updateAvatar,
  };
}
