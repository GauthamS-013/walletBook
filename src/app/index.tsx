import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AddTransactionModal } from '@/components/finance/add-transaction-modal';
import { BalanceCard } from '@/components/finance/balance-card';
import { TransactionItem } from '@/components/finance/transaction-item';
import { CreateProfileModal } from '@/components/profiles/create-profile-modal';
import { ProfileSwitcher } from '@/components/profiles/profile-switcher';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { WrappedModal } from '@/components/wrapped/wrapped-modal';
import {
  Brand,
  CARD_RADIUS,
  MaxContentWidth,
  MonoFont,
  Spacing,
  TAB_BAR_BOTTOM_OFFSET,
  TAB_BAR_HEIGHT,
} from '@/constants/theme';
import { Transaction, useFinance } from '@/context/finance-context';

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const { transactions, balance, totalIncome, totalExpense, deleteTransaction, activeProfile } = useFinance();

  const [addVisible, setAddVisible] = useState(false);
  const [editingTx, setEditingTx] = useState<Transaction | null>(null);
  const [createProfileVisible, setCreateProfileVisible] = useState(false);
  const [wrappedVisible, setWrappedVisible] = useState(false);

  const recent = transactions.slice(0, 3);
  const bottomPad = Math.max(insets.bottom, TAB_BAR_BOTTOM_OFFSET) + TAB_BAR_HEIGHT + Spacing.four;

  const openAdd = () => {
    setEditingTx(null);
    setAddVisible(true);
  };

  const openEdit = (tx: Transaction) => {
    setEditingTx(tx);
    setAddVisible(true);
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
            <ThemedText style={styles.appTitle}>WalletBook</ThemedText>
            <Pressable
              onPress={openAdd}
              style={({ pressed }) => [styles.addBtn, pressed && styles.pressed]}>
              <ThemedText style={styles.addBtnText}>+ Add</ThemedText>
            </Pressable>
          </View>

          {/* Profile switcher */}
          <ProfileSwitcher onAddPress={() => setCreateProfileVisible(true)} />

          {/* Balance card */}
          <BalanceCard
            balance={balance}
            totalIncome={totalIncome}
            totalExpense={totalExpense}
            profileColor={activeProfile.color}
            profileName={activeProfile.name}
            profileEmoji={activeProfile.emoji}
          />

          {/* Monthly Wrapped CTA */}
          <Pressable
            onPress={() => setWrappedVisible(true)}
            style={({ pressed }) => [styles.wrappedCard, pressed && styles.pressed]}>
            <View style={styles.wrappedText}>
              <ThemedText style={styles.wrappedTitle}>Monthly Wrapped</ThemedText>
              <ThemedText style={styles.wrappedSub}>See your monthly spending summary</ThemedText>
            </View>
            <ThemedText style={styles.wrappedArrow}>{'>'}</ThemedText>
          </Pressable>

          {/* Recent transactions */}
          <View style={styles.sectionHeader}>
            <ThemedText style={styles.sectionTitle}>Recent Transactions</ThemedText>
            <Pressable onPress={() => router.navigate('/transactions')} hitSlop={8}>
              <ThemedText style={styles.viewAll}>{'View all >'}</ThemedText>
            </Pressable>
          </View>

          {recent.length === 0 ? (
            <View style={styles.empty}>
              <ThemedText style={styles.emptyTitle}>No transactions yet</ThemedText>
              <ThemedText style={styles.emptySub}>
                Start tracking your income and expenses to see your balance and insights.
              </ThemedText>
              <Pressable
                onPress={openAdd}
                style={({ pressed }) => [styles.emptyCta, pressed && styles.pressed]}>
                <ThemedText style={styles.emptyCtaText}>+ Add Transaction</ThemedText>
              </Pressable>
            </View>
          ) : (
            <View style={styles.list}>
              {recent.map((tx) => (
                <TransactionItem
                  key={tx.id}
                  transaction={tx}
                  onDelete={deleteTransaction}
                  onEdit={openEdit}
                />
              ))}
            </View>
          )}
        </View>
      </ScrollView>

      <AddTransactionModal
        visible={addVisible}
        onClose={() => { setAddVisible(false); setEditingTx(null); }}
        editingTransaction={editingTx}
      />
      <CreateProfileModal visible={createProfileVisible} onClose={() => setCreateProfileVisible(false)} />
      <WrappedModal visible={wrappedVisible} onClose={() => setWrappedVisible(false)} period="month" />
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: Brand.bg },
  scroll: { paddingHorizontal: Spacing.three, alignItems: 'center' },
  inner: { width: '100%', maxWidth: MaxContentWidth, gap: Spacing.three },
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  appTitle: { fontSize: 27, lineHeight: 34, fontWeight: '700', color: Brand.white, fontFamily: MonoFont },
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
  wrappedCard: {
    backgroundColor: Brand.primary,
    borderRadius: CARD_RADIUS,
    paddingHorizontal: Spacing.three,
    paddingVertical: 18,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
  },
  wrappedText: { flex: 1, gap: 6 },
  wrappedTitle: { color: Brand.primaryText, fontSize: 22, lineHeight: 26, fontWeight: '600', fontFamily: MonoFont },
  wrappedSub: { color: Brand.primarySubText, fontSize: 13, fontWeight: '500', fontFamily: MonoFont },
  wrappedArrow: { color: Brand.primarySubText, fontSize: 24, fontWeight: '600', fontFamily: MonoFont },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 2 },
  sectionTitle: { fontSize: 20, fontWeight: '700', color: Brand.white, fontFamily: MonoFont },
  viewAll: { fontSize: 13, fontWeight: '300', color: Brand.primary, fontFamily: MonoFont },
  list: { gap: Spacing.two + 4 },
  empty: {
    padding: 32,
    borderRadius: CARD_RADIUS,
    borderWidth: 1,
    borderColor: Brand.borderSubtle,
    backgroundColor: Brand.surface,
    alignItems: 'center',
    gap: 6,
  },
  emptyTitle: { fontSize: 15, fontWeight: '600', color: Brand.white, fontFamily: MonoFont },
  emptySub: { fontSize: 13, color: Brand.muted, textAlign: 'center', fontFamily: MonoFont, lineHeight: 19 },
  emptyCta: {
    marginTop: 8,
    backgroundColor: Brand.primary,
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: CARD_RADIUS,
  },
  emptyCtaText: { color: Brand.primaryText, fontSize: 13, fontWeight: '700', fontFamily: MonoFont },
});
