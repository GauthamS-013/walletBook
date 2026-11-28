import { useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { CreateProfileModal } from '@/components/profiles/create-profile-modal';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import {
  Brand,
  CARD_RADIUS,
  MaxContentWidth,
  MonoFont,
  Spacing,
  TAB_BAR_BOTTOM_OFFSET,
  TAB_BAR_HEIGHT,
} from '@/constants/theme';
import { formatCurrency, Profile, useFinance } from '@/context/finance-context';
import { useAuth } from '@/context/auth-context';

export default function ProfilesScreen() {
  const insets = useSafeAreaInsets();
  const { profiles, activeProfileId, switchProfile, deleteProfile, resetAllData } = useFinance();
  const { user, signOut } = useAuth();
  const [createVisible, setCreateVisible] = useState(false);

  const bottomPad = Math.max(insets.bottom, TAB_BAR_BOTTOM_OFFSET) + TAB_BAR_HEIGHT + Spacing.four;

  const handleDelete = (profile: Profile) => {
    if (profiles.length <= 1) {
      Alert.alert('Cannot Delete', 'You need at least one profile.');
      return;
    }
    Alert.alert(
      'Delete Profile',
      `Delete "${profile.name}"? All transactions in this profile will be lost.`,
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Delete', style: 'destructive', onPress: () => deleteProfile(profile.id) },
      ]
    );
  };

  return (
    <ThemedView style={styles.screen}>
      <ScrollView
        contentContainerStyle={[
          styles.scroll,
          {
            paddingTop: insets.top + Spacing.two,
            paddingBottom: bottomPad,
          },
        ]}
        showsVerticalScrollIndicator={false}>
        <View style={styles.inner}>
          {/* Header */}
          <View style={styles.headerRow}>
            <View>
              <ThemedText style={styles.subLabel}>Manage Accounts</ThemedText>
              <ThemedText style={styles.title}>Profiles</ThemedText>
            </View>
            <Pressable
              onPress={() => setCreateVisible(true)}
              style={({ pressed }) => [styles.addBtn, pressed && styles.pressed]}>
              <ThemedText style={styles.addBtnText}>+ Add</ThemedText>
            </Pressable>
          </View>

          {/* Profile cards */}
          <View style={styles.list}>
            {profiles.map((profile) => {
              const isActive = profile.id === activeProfileId;
              const income = profile.transactions
                .filter((t) => t.type === 'income')
                .reduce((s, t) => s + t.amount, 0);
              const expense = profile.transactions
                .filter((t) => t.type === 'expense')
                .reduce((s, t) => s + t.amount, 0);
              const profileBalance = income - expense;

              return (
                <Pressable
                  key={profile.id}
                  onPress={() => switchProfile(profile.id)}
                  style={({ pressed }) => [
                    styles.profileCard,
                    isActive ? styles.profileCardActive : styles.profileCardInactive,
                    pressed && styles.pressed,
                  ]}>
                  <View style={styles.profileTop}>
                    <View style={styles.profileLeft}>
                      <View style={[styles.emojiContainer, isActive && styles.emojiContainerActive]}>
                        <ThemedText style={styles.profileEmoji}>{profile.emoji}</ThemedText>
                      </View>
                      <View>
                        <ThemedText style={styles.profileName}>{profile.name}</ThemedText>
                        <ThemedText style={styles.txCount}>
                          {profile.transactions.length} transactions
                        </ThemedText>
                      </View>
                    </View>

                    {isActive && (
                      <View style={styles.activeBadge}>
                        <ThemedText style={styles.activeBadgeText}>Active</ThemedText>
                      </View>
                    )}
                  </View>

                  <View style={styles.divider} />

                  <View style={styles.statsRow}>
                    <View style={styles.stat}>
                      <ThemedText style={styles.statLabel}>Balance</ThemedText>
                      <ThemedText
                        style={[
                          styles.statValue,
                          { color: profileBalance >= 0 ? Brand.white : Brand.expense },
                        ]}>
                        {profileBalance >= 0 ? '' : '−'}{formatCurrency(Math.abs(profileBalance))}
                      </ThemedText>
                    </View>
                    <View style={styles.stat}>
                      <ThemedText style={styles.statLabel}>Income</ThemedText>
                      <ThemedText style={[styles.statValue, { color: Brand.income }]}>
                        +{formatCurrency(income)}
                      </ThemedText>
                    </View>
                    <View style={styles.stat}>
                      <ThemedText style={styles.statLabel}>Spent</ThemedText>
                      <ThemedText style={[styles.statValue, { color: Brand.expense }]}>
                        −{formatCurrency(expense)}
                      </ThemedText>
                    </View>
                  </View>

                  {!isActive && (
                    <Pressable
                      onPress={() => handleDelete(profile)}
                      hitSlop={4}
                      style={({ pressed }) => [styles.deleteBtn, pressed && styles.pressed]}>
                      <ThemedText style={styles.deleteBtnText}>Delete profile</ThemedText>
                    </Pressable>
                  )}
                </Pressable>
              );
            })}
          </View>

          {/* Account & Sign Out */}
          {user && (
            <View style={styles.accountCard}>
              <View style={styles.accountInfo}>
                <ThemedText style={styles.accountLabel}>Signed in as</ThemedText>
                <ThemedText style={styles.accountEmail} numberOfLines={1}>{user.email}</ThemedText>
              </View>
              <Pressable
                onPress={() => {
                  Alert.alert('Sign Out', 'Sign out of WalletBook?', [
                    { text: 'Cancel', style: 'cancel' },
                    { text: 'Sign Out', style: 'destructive', onPress: signOut },
                  ]);
                }}
                style={({ pressed }) => [styles.signOutBtn, pressed && styles.pressed]}>
                <ThemedText style={styles.signOutText}>Sign Out</ThemedText>
              </Pressable>
            </View>
          )}

          {/* Reset */}
          <Pressable
            onPress={() => {
              Alert.alert('Reset All Data', 'This will clear all profiles and transactions and start fresh.', [
                { text: 'Cancel', style: 'cancel' },
                { text: 'Reset', style: 'destructive', onPress: resetAllData },
              ]);
            }}
            style={({ pressed }) => [styles.resetBtn, pressed && styles.pressed]}>
            <ThemedText style={styles.resetText}>↺ Reset all data</ThemedText>
          </Pressable>
        </View>
      </ScrollView>

      <CreateProfileModal visible={createVisible} onClose={() => setCreateVisible(false)} />
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: Brand.bg },
  scroll: { paddingHorizontal: Spacing.three, alignItems: 'center' },
  inner: { width: '100%', maxWidth: MaxContentWidth, gap: Spacing.three },
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  subLabel: { fontSize: 13, color: Brand.primary, fontWeight: '600', fontFamily: MonoFont },
  title: { fontSize: 24, lineHeight: 30, fontWeight: '700', color: Brand.white, fontFamily: MonoFont },
  addBtn: {
    backgroundColor: Brand.white,
    borderWidth: 1,
    borderColor: '#000000',
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: CARD_RADIUS,
    shadowColor: '#000',
    shadowOffset: { width: -2, height: 3 },
    shadowOpacity: 0.3,
    shadowRadius: 0,
    elevation: 4,
  },
  addBtnText: { color: '#212121', fontSize: 15, fontWeight: '600', fontFamily: MonoFont },
  pressed: { opacity: 0.78 },
  list: { gap: Spacing.two + 4 },
  profileCard: {
    borderRadius: CARD_RADIUS,
    padding: Spacing.three,
    gap: Spacing.two,
    borderWidth: 1,
  },
  profileCardActive: {
    backgroundColor: Brand.surface,
    borderColor: Brand.primary,
  },
  profileCardInactive: {
    backgroundColor: Brand.surface,
    borderColor: Brand.borderSubtle,
  },
  profileTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  profileLeft: { flexDirection: 'row', alignItems: 'center', gap: Spacing.two },
  emojiContainer: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.08)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  emojiContainerActive: {
    backgroundColor: 'rgba(187,255,61,0.16)',
  },
  profileEmoji: { fontSize: 22 },
  profileName: { fontSize: 16, fontWeight: '700', color: Brand.white, fontFamily: MonoFont },
  txCount: { fontSize: 12, color: Brand.muted, fontFamily: MonoFont },
  activeBadge: {
    backgroundColor: Brand.primary,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 10,
  },
  activeBadgeText: { color: Brand.primaryText, fontSize: 11, fontWeight: '700', fontFamily: MonoFont },
  divider: { height: 1, backgroundColor: Brand.borderSubtle },
  statsRow: { flexDirection: 'row' },
  stat: { flex: 1, gap: 2 },
  statLabel: { fontSize: 11, color: Brand.muted, textTransform: 'uppercase', letterSpacing: 0.5, fontFamily: MonoFont },
  statValue: { fontSize: 14, fontWeight: '700', fontFamily: MonoFont },
  deleteBtn: { alignSelf: 'flex-start', paddingVertical: 4 },
  deleteBtnText: { color: Brand.expense, fontSize: 12, fontFamily: MonoFont },
  resetBtn: { alignSelf: 'center', paddingVertical: Spacing.two },
  resetText: { color: Brand.muted, fontSize: 13, fontFamily: MonoFont },
  accountCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: Brand.surface,
    borderWidth: 1,
    borderColor: Brand.borderSubtle,
    borderRadius: CARD_RADIUS,
    padding: Spacing.three,
    gap: Spacing.two,
  },
  accountInfo: { flex: 1, gap: 2 },
  accountLabel: { fontSize: 11, color: Brand.muted, fontFamily: MonoFont },
  accountEmail: { fontSize: 13, fontWeight: '600', color: Brand.white, fontFamily: MonoFont },
  signOutBtn: {
    borderWidth: 1,
    borderColor: Brand.expense,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 7,
  },
  signOutText: { color: Brand.expense, fontSize: 12, fontWeight: '600', fontFamily: MonoFont },
});
