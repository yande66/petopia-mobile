import React, { useEffect, useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { StyleSheet, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { RootNavigator } from '@navigation/RootNavigator';
import { colors, PIXEL_UNIT } from '@shared/constants/theme';
import { PixelText } from '@shared/components';
import * as Font from 'expo-font';

// Pixel-art pet sprite for splash (8x10, view-based)
const SplashPet: React.FC = () => {
  const PX = PIXEL_UNIT;
  // Simple cat silhouette pixel grid
  const rows = [
    [0,0,1,1,0,1,1,0],
    [0,1,2,2,0,2,2,1,0],
    [1,2,2,3,2,2,3,2,2,1],
    [1,2,2,2,2,2,2,2,2,1],
    [1,2,3,2,2,2,2,3,2,1],
    [1,2,2,2,2,2,2,2,2,1],
    [1,2,3,2,2,2,2,3,2,1],
    [0,1,2,2,2,2,2,2,1,0],
    [0,0,1,2,2,2,2,1,0,0],
    [0,0,0,1,1,1,1,0,0,0],
  ];
  const palette = ['transparent', colors.woodDark, colors.creamDark, '#6B4F3A'];
  return (
    <View style={{ marginBottom: PX * 6 }}>
      {rows.map((row, y) => (
        <View key={y} style={{ flexDirection: 'row' }}>
          {row.map((c, x) => (
            <View key={x} style={{ width: PX, height: PX, backgroundColor: palette[c] }} />
          ))}
        </View>
      ))}
    </View>
  );
};

// Animated loading dots
const LoadingDots: React.FC = () => {
  const [step, setStep] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setStep(s => (s + 1) % 4), 400);
    return () => clearInterval(t);
  }, []);
  const dots = [0, 1, 2].map(i => (
    <View
      key={i}
      style={{
        width: PIXEL_UNIT * 2,
        height: PIXEL_UNIT * 2,
        backgroundColor: i < step ? colors.wood : colors.borderLight,
        marginHorizontal: PIXEL_UNIT,
      }}
    />
  ));
  return <View style={{ flexDirection: 'row', marginTop: PIXEL_UNIT * 4 }}>{dots}</View>;
};

export default function App() {
  const [fontsLoaded, setFontsLoaded] = useState(false);
  const [fontError, setFontError] = useState<string | null>(null);

  useEffect(() => {
    async function loadFonts() {
      try {
        await Font.loadAsync({
          'Zpix': require('./assets/fonts/Zpix.ttf'),
        });
        setFontsLoaded(true);
      } catch (e: any) {
        console.error('Font load error:', e);
        setFontError(e.message || 'Unknown font error');
        setFontsLoaded(true);
      }
    }
    loadFonts();
  }, []);

  if (!fontsLoaded) {
    return (
      <View style={[styles.root, styles.splash]}>
        <SplashPet />
        <PixelText variant="display" color={colors.woodDark}>PETOPIA</PixelText>
        <PixelText variant="body" color={colors.textSecondary} style={{ marginTop: PIXEL_UNIT * 2 }}>
          像素宠物乐园
        </PixelText>
        <LoadingDots />
        {fontError && (
          <PixelText variant="caption" color={colors.error} style={{ marginTop: PIXEL_UNIT * 4 }}>
            Font error: {fontError}
          </PixelText>
        )}
      </View>
    );
  }

  return (
    <SafeAreaProvider>
      <GestureHandlerRootView style={styles.root}>
        <StatusBar style="dark" />
        <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
          <RootNavigator />
        </SafeAreaView>
      </GestureHandlerRootView>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.cream,
  },
  safeArea: {
    flex: 1,
    backgroundColor: colors.cream,
  },
  splash: {
    justifyContent: 'center',
    alignItems: 'center',
  },
});
