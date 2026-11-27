import { DarkTheme, DefaultTheme, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useColorScheme } from 'react-native';

import { AnimatedSplashOverlay } from '@/components/animated-icon';
import AppTabs from '@/components/app-tabs';
import { RewardOverlay } from '@/components/finance/reward-overlay';
import { OnboardingScreen } from '@/components/onboarding/onboarding-screen';
import { FinanceProvider } from '@/context/finance-context';
import { OnboardingProvider, useOnboarding } from '@/context/onboarding-context';

SplashScreen.preventAutoHideAsync();

function MainApp() {
  const { showOnboarding, completeOnboarding } = useOnboarding();

  return (
    <>
      <AnimatedSplashOverlay />
      <AppTabs />
      <RewardOverlay />
      {showOnboarding && <OnboardingScreen onComplete={completeOnboarding} />}
    </>
  );
}

export default function TabLayout() {
  const colorScheme = useColorScheme();
  return (
    <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
      <FinanceProvider>
        <OnboardingProvider>
          <MainApp />
        </OnboardingProvider>
      </FinanceProvider>
    </ThemeProvider>
  );
}
