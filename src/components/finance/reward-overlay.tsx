import { useEffect, useRef } from 'react';
import { Animated, Dimensions, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Brand, MonoFont } from '@/constants/theme';
import { TransactionType, useFinance } from '@/context/finance-context';

const { width: W, height: H } = Dimensions.get('window');
const CX = W / 2;
const CY = H / 2;

const CONFETTI_COLORS = [
  '#BBFF3D', '#3CF832', '#FFFFFF', '#A3E635',
  '#BBFF3D', '#3CF832', '#FFFFFF', '#D9F99D',
  '#BBFF3D', '#3CF832', '#FFFFFF', '#A3E635',
];

const PARTICLE_COUNT = 18;

function randomBetween(min: number, max: number) {
  return min + Math.random() * (max - min);
}

interface Particle {
  angle: number;
  distance: number;
  color: string;
  size: number;
  opacity: Animated.Value;
  translateX: Animated.Value;
  translateY: Animated.Value;
  scale: Animated.Value;
}

function createParticle(index: number): Particle {
  const angle = (index / PARTICLE_COUNT) * 2 * Math.PI + randomBetween(-0.3, 0.3);
  return {
    angle,
    distance: randomBetween(80, 180),
    color: CONFETTI_COLORS[index % CONFETTI_COLORS.length],
    size: randomBetween(8, 16),
    opacity: new Animated.Value(0),
    translateX: new Animated.Value(0),
    translateY: new Animated.Value(0),
    scale: new Animated.Value(0),
  };
}

function RewardParticles({ running }: { running: boolean }) {
  const particles = useRef<Particle[]>(
    Array.from({ length: PARTICLE_COUNT }, (_, i) => createParticle(i))
  );

  useEffect(() => {
    if (!running) return;

    // Reset
    particles.current.forEach((p) => {
      p.opacity.setValue(0);
      p.translateX.setValue(0);
      p.translateY.setValue(0);
      p.scale.setValue(0);
    });

    const animations = particles.current.map((p, i) =>
      Animated.sequence([
        Animated.delay(i * 20),
        Animated.parallel([
          Animated.timing(p.opacity, { toValue: 1, duration: 100, useNativeDriver: true }),
          Animated.timing(p.scale, { toValue: 1, duration: 200, useNativeDriver: true }),
          Animated.timing(p.translateX, {
            toValue: Math.cos(p.angle) * p.distance,
            duration: 700,
            useNativeDriver: true,
          }),
          Animated.timing(p.translateY, {
            toValue: Math.sin(p.angle) * p.distance,
            duration: 700,
            useNativeDriver: true,
          }),
        ]),
        Animated.timing(p.opacity, { toValue: 0, duration: 300, useNativeDriver: true }),
      ])
    );

    Animated.parallel(animations).start();
  }, [running]);

  return (
    <>
      {particles.current.map((p, i) => (
        <Animated.View
          key={i}
          style={[
            styles.particle,
            {
              width: p.size,
              height: p.size,
              borderRadius: p.size / 2,
              backgroundColor: p.color,
              opacity: p.opacity,
              transform: [
                { translateX: p.translateX },
                { translateY: p.translateY },
                { scale: p.scale },
              ],
            },
          ]}
        />
      ))}
    </>
  );
}

export function RewardOverlay() {
  const { rewardVisible, rewardType, dismissReward } = useFinance();

  const backdropOpacity = useRef(new Animated.Value(0)).current;
  const cardScale = useRef(new Animated.Value(0)).current;
  const emojiScale = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (!rewardVisible) return;

    backdropOpacity.setValue(0);
    cardScale.setValue(0);
    emojiScale.setValue(0);

    Animated.sequence([
      Animated.parallel([
        Animated.timing(backdropOpacity, { toValue: 1, duration: 200, useNativeDriver: true }),
        Animated.spring(cardScale, { toValue: 1, useNativeDriver: true, bounciness: 14 }),
      ]),
      Animated.spring(emojiScale, { toValue: 1, useNativeDriver: true, bounciness: 20 }),
      Animated.delay(900),
      Animated.parallel([
        Animated.timing(backdropOpacity, { toValue: 0, duration: 300, useNativeDriver: true }),
        Animated.timing(cardScale, { toValue: 0.8, duration: 300, useNativeDriver: true }),
      ]),
    ]).start(() => {
      dismissReward();
    });
  }, [rewardVisible]);

  if (!rewardVisible) return null;

  const isIncome = rewardType === 'income';
  const emoji = isIncome ? '💰' : '✅';
  const title = isIncome ? 'Income Added!' : 'Expense Logged!';
  const subtitle = isIncome ? 'Great, keep earning! 🚀' : 'Tracked & under control 📊';
  const color = isIncome ? Brand.income : Brand.primary;

  return (
    <Animated.View style={[styles.backdrop, { opacity: backdropOpacity }]} pointerEvents="none">
      {/* Confetti */}
      <View style={styles.confettiContainer}>
        <RewardParticles running={rewardVisible} />
      </View>

      {/* Center card */}
      <Animated.View style={[styles.card, { transform: [{ scale: cardScale }] }]}>
        <View style={[styles.ring, { borderColor: `${color}40` }]}>
          <View style={[styles.circle, { backgroundColor: `${color}20` }]}>
            <Animated.Text
              style={[styles.emoji, { transform: [{ scale: emojiScale }] }]}>
              {emoji}
            </Animated.Text>
          </View>
        </View>
        <ThemedText type="smallBold" style={[styles.title, { color }]}>
          {title}
        </ThemedText>
        <ThemedText type="small" style={styles.subtitle}>
          {subtitle}
        </ThemedText>
      </Animated.View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    ...StyleSheet.absoluteFill,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 9999,
    backgroundColor: 'rgba(0,0,0,0.25)',
  },
  confettiContainer: {
    position: 'absolute',
    left: CX - 10,
    top: CY - 10,
    width: 20,
    height: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  particle: {
    position: 'absolute',
  },
  card: {
    backgroundColor: Brand.surfaceSolid,
    borderWidth: 1,
    borderColor: Brand.primary,
    borderRadius: 20,
    padding: 28,
    alignItems: 'center',
    gap: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.35,
    shadowRadius: 20,
    elevation: 12,
    minWidth: 220,
  },
  ring: {
    width: 96,
    height: 96,
    borderRadius: 48,
    borderWidth: 3,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  circle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emoji: {
    fontSize: 36,
  },
  title: {
    fontSize: 18,
    textAlign: 'center',
    fontFamily: MonoFont,
  },
  subtitle: {
    textAlign: 'center',
    color: Brand.muted,
    fontFamily: MonoFont,
  },
});
