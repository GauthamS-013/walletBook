import { Ionicons } from '@expo/vector-icons';
import { router, Slot, usePathname } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { Brand, MonoFont, TAB_BAR_BOTTOM_OFFSET, TAB_BAR_HEIGHT } from '@/constants/theme';

const TABS = [
  { name: 'Home',     href: '/',             icon: 'home',       iconOutline: 'home-outline' },
  { name: 'Log',      href: '/transactions', icon: 'calendar',   iconOutline: 'calendar-outline' },
  { name: 'Charts',   href: '/explore',      icon: 'stats-chart', iconOutline: 'stats-chart-outline' },
  { name: 'Profiles', href: '/profiles',     icon: 'happy',      iconOutline: 'happy-outline' },
] as const;

export default function AppTabs() {
  const insets = useSafeAreaInsets();
  const pathname = usePathname();

  const bottomOffset = Math.max(insets.bottom, TAB_BAR_BOTTOM_OFFSET);

  return (
    <View style={styles.root}>
      {/* Page content via expo-router Slot */}
      <View style={styles.content}>
        <Slot />
      </View>

      {/* Floating glass pill bottom tab bar (matches Figma WalletBook) */}
      <View style={[styles.tabBarWrapper, { bottom: bottomOffset }]}>
        <View style={styles.tabBar}>
          {TABS.map((tab) => {
            const isActive =
              tab.href === '/'
                ? pathname === '/' || pathname === '/index'
                : pathname.startsWith(tab.href);

            return (
              <Pressable
                key={tab.href}
                onPress={() => router.navigate(tab.href)}
                style={({ pressed }) => [styles.tab, pressed && styles.tabPressed]}>
                <Ionicons
                  name={(isActive ? tab.icon : tab.iconOutline) as any}
                  size={21}
                  color={isActive ? Brand.white : Brand.muted}
                />
                <ThemedText
                  style={[
                    styles.tabLabel,
                    { color: isActive ? Brand.primary : Brand.white },
                  ]}>
                  {tab.name}
                </ThemedText>
              </Pressable>
            );
          })}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: Brand.bg,
  },
  content: {
    flex: 1,
  },
  tabBarWrapper: {
    position: 'absolute',
    left: 16,
    right: 16,
    alignItems: 'center',
    pointerEvents: 'box-none',
  },
  tabBar: {
    width: '100%',
    maxWidth: 460,
    height: TAB_BAR_HEIGHT,
    borderRadius: 85,
    backgroundColor: 'rgba(43, 48, 34, 0.92)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.16)',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    paddingHorizontal: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.35,
    shadowRadius: 12,
    elevation: 10,
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
    paddingVertical: 4,
  },
  tabPressed: {
    opacity: 0.7,
  },
  tabLabel: {
    fontSize: 11,
    fontWeight: '400',
    fontFamily: MonoFont,
  },
});
