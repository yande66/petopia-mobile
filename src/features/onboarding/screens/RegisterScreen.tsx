import React, { useState } from 'react';
import { View, StyleSheet, ScrollView, KeyboardAvoidingView, Platform } from 'react-native';
import { PixelText, PixelButton, PixelInput, PixelCard } from '@shared/components';
import { colors, spacing } from '@shared/constants/theme';
import { useAuth } from '@shared/hooks';
import { generateSeed } from '@shared/utils/pixel';

interface RegisterScreenProps {
  onComplete: () => void;
}

export const RegisterScreen: React.FC<RegisterScreenProps> = ({ onComplete }) => {
  const { signUp } = useAuth();
  const [mode, setMode] = useState<'login' | 'register'>('register');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [nickname, setNickname] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async () => {
    setError('');
    if (!email || !password) {
      setError('请填写所有必填项');
      return;
    }
    if (mode === 'register' && !nickname) {
      setError('请输入昵称');
      return;
    }

    setLoading(true);
    try {
      if (mode === 'register') {
        const defaultAvatar = {
          skinTone: 'warm',
          eyes: 'round',
          hair: 'short',
          hairColor: '#4A3528',
          outfit: 'casual',
          accessory: 'none',
        };
        await signUp(email, password, nickname, defaultAvatar);
      }
      onComplete();
    } catch (e: any) {
      setError(e.message || '操作失败，请重试');
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView
        contentContainerStyle={styles.page}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.header}>
          <PixelText variant="h1" color={colors.brownDark} align="center">
            {mode === 'register' ? '创建账号' : '欢迎回来'}
          </PixelText>
          <PixelText variant="body" color={colors.textSecondary} align="center">
            {mode === 'register'
              ? '加入PETOPIA，开启像素宠物之旅'
              : '登录以继续你的冒险'}
          </PixelText>
        </View>

        <PixelCard variant="elevated" style={styles.formCard}>
          {mode === 'register' ? (
            <PixelInput
              label="昵称"
              placeholder="起一个可爱的名字吧"
              value={nickname}
              onChangeText={setNickname}
              maxLength={12}
            />
          ) : null}

          <PixelInput
            label="邮箱"
            placeholder="your@email.com"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
          />

          <PixelInput
            label="密码"
            placeholder={mode === 'register' ? '至少6位密码' : '输入密码'}
            value={password}
            onChangeText={setPassword}
            secureTextEntry
          />

          {error ? (
            <PixelText variant="caption" color={colors.error}>
              {error}
            </PixelText>
          ) : null}

          <PixelButton
            variant="primary"
            size="lg"
            title={mode === 'register' ? '注册并开始捏脸' : '登录'}
            onPress={handleSubmit}
            loading={loading}
            fullWidth
          />
        </PixelCard>

        <View style={styles.switchMode}>
          <PixelText variant="body" color={colors.textSecondary}>
            {mode === 'register' ? '已有账号？' : '还没有账号？'}
          </PixelText>
          <PixelButton
            variant="ghost"
            size="sm"
            title={mode === 'register' ? '去登录' : '去注册'}
            onPress={() => setMode(mode === 'register' ? 'login' : 'register')}
          />
        </View>

        <View style={styles.dots}>
          <View style={styles.dot} />
          <View style={styles.dot} />
          <View style={styles.dot} />
          <View style={[styles.dot, styles.dotActive]} />
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  flex: { flex: 1 },
  page: {
    flexGrow: 1,
    backgroundColor: colors.cream,
    paddingHorizontal: spacing.xl,
    paddingTop: 60,
    paddingBottom: 40,
    gap: spacing.lg,
  },
  header: {
    gap: spacing.sm,
    alignItems: 'center',
  },
  formCard: {
    gap: spacing.md,
    padding: spacing.lg,
  },
  switchMode: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: spacing.xs,
  },
  dots: {
    flexDirection: 'row',
    gap: spacing.sm,
    justifyContent: 'center',
  },
  dot: {
    width: 8,
    height: 8,
    backgroundColor: colors.warmGray,
    borderWidth: 1,
    borderColor: colors.border,
  },
  dotActive: {
    backgroundColor: colors.wood,
    borderColor: colors.woodDark,
    width: 10,
    height: 10,
  },
});
