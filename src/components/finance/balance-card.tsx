import { StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Brand, CARD_RADIUS, MonoFont, Spacing } from '@/constants/theme';
import { formatCurrency } from '@/context/finance-context';

interface BalanceCardProps {
  balance: number;
  totalIncome: number;
  totalExpense: number;
  profileColor: string;
  profileName: string;
  profileEmoji: string;
}

export function BalanceCard({
  balance,
  totalIncome,
  totalExpense,
  profileName,
}: BalanceCardProps) {
  const isPositive = balance >= 0;

  return (
    <View style={styles.card}>
      <View style={styles.topRow}>
        <ThemedText style={styles.profileLabel}>{profileName}</ThemedText>
        <View style={styles.statusDot} />
      </View>

      <ThemedText style={styles.label}>TOTAL BALANCE</ThemedText>
      <ThemedText style={[styles.balanceText, { color: isPositive ? Brand.white : Brand.expense }]}>
        {balance < 0 ? `−${formatCurrency(Math.abs(balance), true)}` : formatCurrency(balance, true)}
      </ThemedText>

      {/* Signature Volt Lime Divider Bar */}
      <View style={styles.limeBar} />

      <View style={styles.row}>
        <StatBlock label="Income" amount={totalIncome} />
        <View style={styles.vDivider} />
        <StatBlock label="Expenses" amount={totalExpense} />
      </View>
    </View>
  );
}

function StatBlock({ label, amount }: { label: string; amount: number }) {
  return (
    <View style={styles.statBlock}>
      <View style={styles.statHeader}>
        <View style={styles.dot} />
        <ThemedText style={styles.statLabel}>{label}</ThemedText>
      </View>
      <ThemedText style={styles.statAmount}>{formatCurrency(amount)}</ThemedText>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Brand.surface,
    borderRadius: CARD_RADIUS,
    borderWidth: 1,
    borderColor: Brand.borderSubtle,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.three,
    gap: Spacing.two,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  profileLabel: {
    color: Brand.primary,
    fontSize: 13,
    fontWeight: '600',
    fontFamily: MonoFont,
  },
  statusDot: {
    width: 9,
    height: 9,
    borderRadius: 4.5,
    backgroundColor: Brand.primary,
  },
  label: {
    color: Brand.white,
    fontSize: 15,
    fontWeight: '600',
    letterSpacing: -0.5,
    marginTop: 4,
    fontFamily: MonoFont,
  },
  balanceText: {
    fontSize: 34,
    lineHeight: 42,
    fontWeight: '700',
    fontFamily: MonoFont,
  },
  limeBar: {
    height: 2.5,
    borderRadius: 2,
    backgroundColor: Brand.primary,
    marginVertical: 4,
  },
  row: {
    flexDirection: 'row',
    paddingTop: 4,
  },
  vDivider: {
    width: 1,
    backgroundColor: 'rgba(255,255,255,0.16)',
    marginHorizontal: Spacing.three,
  },
  statBlock: {
    flex: 1,
    gap: 6,
  },
  statHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  dot: {
    width: 7,
    height: 7,
    borderRadius: 3.5,
    backgroundColor: Brand.primary,
  },
  statLabel: {
    color: Brand.primary,
    fontSize: 13,
    fontWeight: '600',
    fontFamily: MonoFont,
  },
  statAmount: {
    color: Brand.white,
    fontSize: 16,
    fontWeight: '700',
    fontFamily: MonoFont,
  },
});
