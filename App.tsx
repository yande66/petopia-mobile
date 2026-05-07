import React, { useEffect, useCallback } from 'react';
import { StatusBar } from 'expo-status-bar';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { StyleSheet, View, Text } from 'react-native';
import { RootNavigator } from '@navigation/RootNavigator';
import { colors } from '@shared/constants/theme';

// Import pixel font (will be loaded via expo-font in production)
// import { useFonts } from 'expo-font';

export default function App() {
  // Font loading will be uncommented when the font file is available
  // const [fontsLoaded] = useFonts({
  //   'Zpix': require('./assets/fonts/zpix.ttf'),
  // });

  // if (!fontsLoaded) {
  //   return null; // Or a splash screen
  // }

  return (
    <GestureHandlerRootView style={styles.root}>
      <StatusBar style="dark" />
      <RootNavigator />
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.cream,
  },
});
