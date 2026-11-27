import React, { useRef, useState } from 'react';
import {
  Dimensions,
  FlatList,
  Pressable,
  StyleSheet,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { Brand, CARD_RADIUS, MonoFont } from '@/constants/theme';

const { width: W } = Dimensions.get('window');

interface Slide {
  emoji: string;
  title: string;
  subtitle: string;
}

const SLIDES: Slide[] = [
  {
    emoji: '💼',
    title: 'Welcome to\nWalletBook',
    subtitle: 'Smart finance tracking for modern life. Know where your money goes.',
  },
  {
    emoji: '📝',
    title: 'Track Every\nTransaction',
    subtitle: 'Log income and expenses with categories. Edit or filter anytime.',
  },
  {
    emoji: '👨‍👩‍👧‍👦',
    title: 'Multiple\nProfiles',
    subtitle: 'Personal, Family, Business — manage all your finances in one place.',
  },
  {
    emoji: '📊',
    title: 'Monthly\nWrapped',
    subtitle: 'Get monthly spending summaries and personalized saving tips.',
  },
];

interface OnboardingScreenProps {
  onComplete: () => void;
}

export function OnboardingScreen({ onComplete }: OnboardingScreenProps) {
  const insets = useSafeAreaInsets();
  const flatListRef = useRef<FlatList>(null);
  const [current, setCurrent] = useState(0);

  const isLast = current === SLIDES.length - 1;

  const goNext = () => {
    if (isLast) {
      onComplete();
    } else {
      const next = current + 1;
      flatListRef.current?.scrollToIndex({ index: next, animated: true });
      setCurrent(next);
    }
  };

  return (
    <View style={[styles.container, { paddingBottom: insets.bottom + 24, paddingTop: insets.top }]}>
      {/* Skip button */}
      {!isLast && (
        <Pressable
          onPress={onComplete}
          hitSlop={12}
          style={[styles.skipBtn, { top: insets.top + 16 }]}>
          <ThemedText style={styles.skipText}>Skip</ThemedText>
        </Pressable>
      )}

      {/* Slides */}
      <FlatList
        ref={flatListRef}
        data={SLIDES}
        keyExtractor={(_, i) => String(i)}
        horizontal
        pagingEnabled
        scrollEnabled={false}
        showsHorizontalScrollIndicator={false}
        renderItem={({ item }) => (
          <View style={styles.slide}>
            <View style={styles.emojiCircle}>
              <ThemedText style={styles.slideEmoji}>{item.emoji}</ThemedText>
            </View>
            <ThemedText style={styles.slideTitle}>{item.title}</ThemedText>
            <ThemedText style={styles.slideSubtitle}>{item.subtitle}</ThemedText>
          </View>
        )}
        style={styles.flatList}
      />

      {/* Dots */}
      <View style={styles.dots}>
        {SLIDES.map((_, i) => (
          <View
            key={i}
            style={[
              styles.dot,
              i === current ? styles.dotActive : styles.dotInactive,
            ]}
          />
        ))}
      </View>

      {/* CTA button */}
      <Pressable
        onPress={goNext}
        style={({ pressed }) => [styles.ctaBtn, pressed && styles.pressed]}>
        <ThemedText style={styles.ctaText}>
          {isLast ? 'Get Started' : 'Next'}
        </ThemedText>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    ...StyleSheet.absoluteFill,
    backgroundColor: Brand.bg,
    zIndex: 1000,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 24,
  },
  skipBtn: {
    position: 'absolute',
    right: 24,
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: Brand.borderSubtle,
    backgroundColor: Brand.surface,
  },
  skipText: {
    color: Brand.white,
    fontSize: 13,
    fontWeight: '600',
    fontFamily: MonoFont,
  },
  flatList: {
    flexGrow: 0,
    width: W,
  },
  slide: {
    width: W,
    alignItems: 'center',
    paddingHorizontal: 36,
    gap: 20,
  },
  emojiCircle: {
    width: 112,
    height: 112,
    borderRadius: 56,
    backgroundColor: 'rgba(187,255,61,0.12)',
    borderWidth: 1.5,
    borderColor: Brand.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  slideEmoji: {
    fontSize: 50,
    lineHeight: 62,
  },
  slideTitle: {
    color: Brand.white,
    fontSize: 30,
    fontWeight: '700',
    textAlign: 'center',
    lineHeight: 38,
    fontFamily: MonoFont,
  },
  slideSubtitle: {
    color: Brand.muted,
    fontSize: 15,
    textAlign: 'center',
    lineHeight: 23,
    fontFamily: MonoFont,
  },
  dots: {
    flexDirection: 'row',
    gap: 8,
  },
  dot: {
    height: 8,
    borderRadius: 4,
  },
  dotActive: {
    width: 24,
    backgroundColor: Brand.primary,
  },
  dotInactive: {
    width: 8,
    backgroundColor: 'rgba(255,255,255,0.25)',
  },
  ctaBtn: {
    backgroundColor: Brand.primary,
    borderRadius: CARD_RADIUS,
    paddingVertical: 16,
    paddingHorizontal: 52,
    alignItems: 'center',
  },
  ctaText: {
    color: Brand.primaryText,
    fontSize: 16,
    fontWeight: '700',
    fontFamily: MonoFont,
  },
  pressed: {
    opacity: 0.85,
  },
});
