import { Pressable, ScrollView, StyleSheet } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Brand, CHIP_RADIUS, MonoFont, Spacing } from '@/constants/theme';
import { Profile, useFinance } from '@/context/finance-context';

interface ProfileSwitcherProps {
  onAddPress: () => void;
}

export function ProfileSwitcher({ onAddPress }: ProfileSwitcherProps) {
  const { profiles, activeProfileId, switchProfile } = useFinance();

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.row}>
      {profiles.map((profile) => (
        <ProfileChip
          key={profile.id}
          profile={profile}
          active={profile.id === activeProfileId}
          onPress={() => switchProfile(profile.id)}
        />
      ))}
      <Pressable
        onPress={onAddPress}
        style={({ pressed }) => [styles.addChip, pressed && styles.pressed]}>
        <ThemedText style={styles.addName}>+ Add</ThemedText>
      </Pressable>
    </ScrollView>
  );
}

function ProfileChip({
  profile,
  active,
  onPress,
}: {
  profile: Profile;
  active: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.chip,
        active ? styles.activeChip : styles.inactiveChip,
        pressed && styles.pressed,
      ]}>
      <ThemedText
        style={[
          styles.name,
          { color: active ? Brand.primary : Brand.white },
        ]}>
        {profile.name}
      </ThemedText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    gap: Spacing.two,
    paddingVertical: 2,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: CHIP_RADIUS,
    borderWidth: 1,
  },
  activeChip: {
    borderColor: Brand.primary,
    backgroundColor: 'rgba(187,255,61,0.08)',
  },
  inactiveChip: {
    borderColor: 'rgba(255,255,255,0.45)',
    backgroundColor: 'transparent',
  },
  addChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: CHIP_RADIUS,
    borderWidth: 1,
    borderColor: Brand.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  name: {
    fontSize: 15,
    fontWeight: '600',
    fontFamily: MonoFont,
  },
  addName: {
    fontSize: 15,
    fontWeight: '600',
    color: Brand.white,
    fontFamily: MonoFont,
  },
  pressed: {
    opacity: 0.75,
  },
});
