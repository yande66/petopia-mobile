import React, { useRef, useState } from 'react';
import { View, StyleSheet, Dimensions } from 'react-native';
import PagerView from 'react-native-pager-view';
import { WelcomeScreen } from '@features/onboarding/screens/WelcomeScreen';
import { HowToPlayScreen } from '@features/onboarding/screens/HowToPlayScreen';
import { BoardingIntroScreen } from '@features/onboarding/screens/BoardingIntroScreen';
import { RegisterScreen } from '@features/onboarding/screens/RegisterScreen';
import { useAuthStore } from '@shared/store';

interface OnboardingNavigatorProps {
  onComplete: () => void;
}

const { width } = Dimensions.get('window');

export const OnboardingNavigator: React.FC<OnboardingNavigatorProps> = ({ onComplete }) => {
  const pagerRef = useRef<PagerView>(null);
  const [currentPage, setCurrentPage] = useState(0);

  const goNext = () => {
    if (currentPage < 3) {
      pagerRef.current?.setPage(currentPage + 1);
    }
  };

  const handleRegisterComplete = () => {
    // This will be called from RegisterScreen after successful registration/login
    onComplete();
  };

  return (
    <View style={styles.container}>
      <PagerView
        ref={pagerRef}
        style={styles.pager}
        initialPage={0}
        scrollEnabled={false}
        onPageSelected={(e) => setCurrentPage(e.nativeEvent.position)}
      >
        <View key="1" style={styles.page}>
          <WelcomeScreen onNext={goNext} />
        </View>
        <View key="2" style={styles.page}>
          <HowToPlayScreen onNext={goNext} />
        </View>
        <View key="3" style={styles.page}>
          <BoardingIntroScreen onNext={goNext} />
        </View>
        <View key="4" style={styles.page}>
          <RegisterScreen onComplete={handleRegisterComplete} />
        </View>
      </PagerView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  pager: { flex: 1 },
  page: { flex: 1, width },
});
