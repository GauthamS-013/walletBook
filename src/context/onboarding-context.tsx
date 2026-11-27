import * as SecureStore from 'expo-secure-store';
import React, { createContext, useContext, useEffect, useState } from 'react';

const KEY = 'walletbook_onboarding_v1';

interface OnboardingContextValue {
  showOnboarding: boolean;
  completeOnboarding: () => void;
}

const OnboardingContext = createContext<OnboardingContextValue>({
  showOnboarding: false,
  completeOnboarding: () => {},
});

export function OnboardingProvider({ children }: { children: React.ReactNode }) {
  const [showOnboarding, setShowOnboarding] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    SecureStore.getItemAsync(KEY)
      .then((val) => {
        if (val !== 'done') setShowOnboarding(true);
      })
      .catch(() => setShowOnboarding(true))
      .finally(() => setReady(true));
  }, []);

  const completeOnboarding = () => {
    setShowOnboarding(false);
    SecureStore.setItemAsync(KEY, 'done').catch(() => {});
  };

  if (!ready) return null;

  return (
    <OnboardingContext.Provider value={{ showOnboarding, completeOnboarding }}>
      {children}
    </OnboardingContext.Provider>
  );
}

export function useOnboarding() {
  return useContext(OnboardingContext);
}
