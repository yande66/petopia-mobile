/**
 * CertifyScreen - Boarding provider identity certification
 */

import React, { useState } from 'react';
import { View, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { PixelText, PixelButton, PixelCard, PixelInput, PixelBadge, PixelIcon } from '@shared/components';
import { colors, spacing } from '@shared/constants/theme';
import { useBoarding } from '@features/boarding/hooks/useBoarding';
import type { BoardingCert } from '@shared/types';

interface CertifyScreenProps {
  navigation: any;
}

const CERT_OPTIONS: { id: BoardingCert['certType']; label: string; hint: string }[] = [
  { id: 'id_card', label: '身份证', hint: '身份证照片' },
  { id: 'pet_license', label: '宠物证', hint: '宠物证书照片' },
  { id: 'vet_record', label: '兽医记录', hint: '兽医记录照片' },
];

export const CertifyScreen: React.FC<CertifyScreenProps> = ({ navigation }) => {
  const { certStatus, certify } = useBoarding();

  const [certType, setCertType] = useState<BoardingCert['certType']>('id_card');
  const [name, setName] = useState('');
  const [idNumber, setIdNumber] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = () => {
    certify(certType, name, idNumber);
    setSubmitted(true);
  };

  if (submitted || certStatus === 'pending') {
    return (
      <View style={styles.successContainer}>
        <PixelText variant="h2" color={colors.brownDark} align="center">认证资料已提交</PixelText>
        <PixelText variant="body" color={colors.textSecondary} align="center">
          我们会在1-3个工作日内完成审核
        </PixelText>
        <PixelBadge label="审核中" variant="warning" />
        <PixelButton variant="primary" size="md" title="返回" onPress={() => navigation.goBack()} />
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.scrollContent}>
      <PixelText variant="h2" color={colors.brownDark} align="center">寄养人实名认证</PixelText>
      <PixelText variant="body" color={colors.textSecondary} align="center">
        认证后可提升信任评级，更多宠物主人愿意选择你
      </PixelText>

      <View style={styles.certTypes}>
        {CERT_OPTIONS.map((ct) => (
          <TouchableOpacity
            key={ct.id}
            style={[styles.certTypeCard, certType === ct.id && styles.certTypeActive]}
            onPress={() => setCertType(ct.id)}
          >
            <PixelText variant="h3" color={certType === ct.id ? colors.wood : colors.textSecondary}>
              {ct.label}
            </PixelText>
          </TouchableOpacity>
        ))}
      </View>

      <PixelCard variant="default" style={styles.formCard}>
        <PixelInput
          label="真实姓名"
          placeholder="请输入您的真实姓名"
          value={name}
          onChangeText={setName}
        />
        <PixelInput
          label={certType === 'id_card' ? '身份证号' : '证书编号'}
          placeholder="请输入编号"
          value={idNumber}
          onChangeText={setIdNumber}
        />
        <TouchableOpacity style={styles.uploadArea}>
          <PixelIcon name="photo" size={40} />
          <PixelText variant="body" color={colors.textMuted}>
            点击上传{CERT_OPTIONS.find(c => c.id === certType)?.hint || '照片'}
          </PixelText>
        </TouchableOpacity>

        <PixelButton
          variant="primary"
          size="lg"
          title="提交认证"
          onPress={handleSubmit}
          fullWidth
          disabled={!name || !idNumber}
        />
      </PixelCard>

      <View style={styles.privacyNote}>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 4 }}>
          <PixelIcon name="lock" size={14} />
          <PixelText variant="caption" color={colors.textMuted} align="center">
            你的信息将被加密存储，仅用于身份验证
          </PixelText>
        </View>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.cream },
  scrollContent: { padding: spacing.md, gap: spacing.md, paddingBottom: 40 },
  successContainer: {
    flex: 1,
    backgroundColor: colors.cream,
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.xl,
    gap: spacing.md,
  },
  certTypes: { flexDirection: 'row', gap: spacing.sm },
  certTypeCard: {
    flex: 1,
    padding: spacing.md,
    borderWidth: 2,
    borderColor: colors.border,
    borderRadius: 8,
    backgroundColor: colors.surface,
    alignItems: 'center',
    gap: 4,
  },
  certTypeActive: { borderColor: colors.wood, backgroundColor: colors.creamDark },
  formCard: { padding: spacing.md, gap: spacing.md },
  uploadArea: {
    height: 100,
    borderWidth: 2,
    borderColor: colors.border,
    borderStyle: 'dashed',
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
  },
  privacyNote: { paddingVertical: spacing.md },
});
