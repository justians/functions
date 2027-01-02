import { DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';

import { AnimatedSplashOverlay } from '@/components/animated-icon';
import { tools } from '@/tools';

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  return (
    <ThemeProvider value={DefaultTheme}>
      <AnimatedSplashOverlay />
      <Stack
        screenOptions={({ route }) => ({
          // Tool screens take their header title from the tools list.
          title: tools.find((tool) => tool.route === `/${route.name}`)?.name ?? 'Functions',
        })}
      />
    </ThemeProvider>
  );
}
