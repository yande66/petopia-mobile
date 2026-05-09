/**
 * RatingScreen - Rate a boarding experience
 */

import React, { useState } from 'react';
import { View, StyleSheet, TouchableOpacity, TextInput } from 'react-native';
import { PixelText, PixelButton, PixelCard, PixelIcon } from '@shared/components';
import { colors, spacing } from '@shared/constants/theme';
import { useBoarding } from '@features/boarding/hooks/useBoarding';

interface RatingScreenProps {
  route: { params: { listingId: string; revieweeId: string } };
  navigation: any;
}

export const RatingScreen: React.FC<RatingScreenProps> = ({ route, navigation }) => {
  const { listingId, revieweeId } = route.params;
  const { reviewListing } = useBoarding();

  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const ratingLabels = ['', '需要改进', '还行', '还不错', '很满意', '太棒了！'];

  const handleSubmit = () => {
    reviewListing(listingId, revieweeId, rating, comment);
    setSubmitted(true);
    setTimeout(() => navigation.goBack(), 2000);
  };

  if (submitted) {
    return (
      <View style={styles.successContainer}>
        <PixelIcon name="star" size={48} />
        <PixelText variant="h2" color={colors.brownDark} align="center">评价已提交</PixelText>
        <PixelText variant="body" color={colors.textSecondary} align="center">
          感谢你的反馈，这将帮助更多宠物主人
        </PixelText>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <PixelCard variant="elevated" style={styles.card}>
        <PixelText variant="h2" color={colors.brownDark} align="center">评价本次寄养体验</PixelText>

        <View style={styles.stars}>
          {[1, 2, 3, 4, 5].map((star) => (
            <TouchableOpacity key={star} onPress={() => setRating(star)}>
              <PixelIcon
                name={star <= rating ? 'star' : 'star'}
                size={36}
                color={star <= rating ? colors.star : colors.border}
              />
            </TouchableOpacity>
          ))}
        </View>

        <PixelText variant="body" color={colors.textSecondary} align="center">
          {ratingLabels[rating]}
        </PixelText>

        <View style={styles.commentBox}>
          <TextInput
            style={styles.commentInput}
            placeholder="分享你的体验..."
            placeholderTextColor={colors.textMuted}
            value={comment}
            onChangeText={setComment}
            multiline
            numberOfLines={3}
            maxLength={300}
          />
        </View>

        <PixelButton
          variant="primary"
          size="lg"
          title="提交评价"
          onPress={handleSubmit}
          fullWidth
          disabled={rating === 0}
        />
      </PixelCard>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.cream,
    justifyContent: 'center',
    padding: spacing.xl,
  },
  successContainer: {
    flex: 1,
    backgroundColor: colors.cream,
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.xl,
    gap: spacing.md,
  },
  card: {
    padding: spacing.lg,
    gap: spacing.lg,
    alignItems: 'center',
  },
  stars: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  commentBox: {
    width: '100%',
    borderWidth: 2,
    borderColor: colors.border,
    borderRadius: 8,
    backgroundColor: colors.white,
    padding: spacing.sm,
  },
  commentInput: {
    fontFamily: 'Zpix',
    fontSize: 14,
    color: colors.textPrimary,
    minHeight: 80,
    textAlignVertical: 'top',
  },
});
