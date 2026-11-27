import { useMemo } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { CategoryBars } from '@/components/charts/category-bars';
import { MonthlyTrend } from '@/components/charts/monthly-trend';
import { TransactionItem } from '@/components/finance/transaction-item';
import { ThemedText } from '@/components/themed-text';
import { Brand, CARD_RADIUS, MonoFont, Spacing } from '@/constants/theme';
import {
  FinancialTip,
  formatCurrency,
  generateMonthlyTips,
  getMonthKey,
  useFinance,
} from '@/context/finance-context';

interface WrappedModalProps {
  visible: boolean;
  onClose: () => void;
  period?: 'month' | 'year';
}

export function WrappedModal({ visible, onClose, period = 'month' }: WrappedModalProps) {
  const { activeProfile, transactions } = useFinance();
  const insets = useSafeAreaInsets();

  const now = new Date();
  const periodKey =
    period === 'month'
      ? `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`
      : `${now.getFullYear()}`;

  const periodLabel =
    period === 'month'
      ? now.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
      : `${now.getFullYear()} Annual`;

  const { periodTxs, totalIncome, totalExpense, balance, savingsRate, tips } = useMemo(() => {
    const periodTxs = transactions.filter((tx) => {
      if (period === 'month') return getMonthKey(tx.timestamp) === periodKey;
      return new Date(tx.timestamp).getFullYear() === now.getFullYear();
    });

    const totalIncome = periodTxs.filter((t) => t.type === 'income').reduce((s, t) => s + t.amount, 0);
    const totalExpense = periodTxs.filter((t) => t.type === 'expense').reduce((s, t) => s + t.amount, 0);
    const balance = totalIncome - totalExpense;
    const savingsRate = totalIncome > 0 ? Math.round(((totalIncome - totalExpense) / totalIncome) * 100) : 0;
    const tips = generateMonthlyTips(periodTxs);

    return { periodTxs, totalIncome, totalExpense, balance, savingsRate, tips };
  }, [transactions, periodKey]);

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet" onRequestClose={onClose}>
      <View style={styles.container}>
        {/* Header */}
        <View style={[styles.header, { paddingTop: insets.top + 16 }]}>
          <View style={styles.headerContent}>
            <View>
              <ThemedText style={styles.headerSub}>
                {activeProfile.name} • {periodLabel}
              </ThemedText>
              <ThemedText style={styles.headerTitle}>
                {period === 'month' ? 'Monthly Wrapped' : 'Year in Review'}
              </ThemedText>
            </View>
          </View>
          <Pressable onPress={onClose} hitSlop={12} style={styles.closeBtn}>
            <ThemedText style={styles.closeBtnText}>✕</ThemedText>
          </Pressable>
        </View>

        <ScrollView
          contentContainerStyle={[styles.scroll, { paddingBottom: insets.bottom + 24 }]}
          showsVerticalScrollIndicator={false}>

          {/* Key stats */}
          <View style={styles.statsRow}>
            <StatCard label="Income" value={formatCurrency(totalIncome)} color={Brand.income} />
            <StatCard label="Expenses" value={formatCurrency(totalExpense)} color={Brand.expense} />
          </View>
          <View style={styles.statsRow}>
            <StatCard
              label="Net Balance"
              value={`${balance >= 0 ? '+' : '−'}${formatCurrency(Math.abs(balance))}`}
              color={balance >= 0 ? Brand.white : Brand.expense}
            />
            <StatCard label="Savings Rate" value={`${savingsRate}%`} color={Brand.primary} />
          </View>

          {/* Transaction count */}
          <View style={styles.section}>
            <ThemedText style={styles.sectionLabel}>ACTIVITY</ThemedText>
            <View style={styles.activityRow}>
              <ActivityPill label={`${periodTxs.filter(t => t.type === 'income').length} income`} color={Brand.income} />
              <ActivityPill label={`${periodTxs.filter(t => t.type === 'expense').length} expenses`} color={Brand.expense} />
              <ActivityPill label={`${periodTxs.length} total`} color={Brand.muted} />
            </View>
          </View>

          {/* Category breakdown */}
          <View style={styles.section}>
            <ThemedText style={styles.sectionLabel}>SPENDING BREAKDOWN</ThemedText>
            <View style={styles.card}>
              <CategoryBars transactions={periodTxs} />
            </View>
          </View>

          {/* Monthly trend (year view only) */}
          {period === 'year' && (
            <View style={styles.section}>
              <ThemedText style={styles.sectionLabel}>6-MONTH TREND</ThemedText>
              <View style={styles.card}>
                <MonthlyTrend transactions={transactions} />
              </View>
            </View>
          )}

          {/* Tips */}
          <View style={styles.section}>
            <ThemedText style={styles.sectionLabel}>💡 PERSONALIZED TIPS</ThemedText>
            {tips.map((tip, i) => (
              <TipCard key={i} tip={tip} />
            ))}
          </View>

          {/* Monthly transactions list (month view only) */}
          {period === 'month' && periodTxs.length > 0 && (
            <View style={styles.section}>
              <ThemedText style={styles.sectionLabel}>THIS MONTH'S TRANSACTIONS</ThemedText>
              <View style={styles.txList}>
                {periodTxs.map((tx) => (
                  <TransactionItem key={tx.id} transaction={tx} />
                ))}
              </View>
            </View>
          )}
        </ScrollView>
      </View>
    </Modal>
  );
}

function StatCard({
  label,
  value,
  color,
}: {
  label: string;
  value: string;
  color: string;
}) {
  return (
    <View style={styles.statCard}>
      <ThemedText style={styles.statLabel}>{label}</ThemedText>
      <ThemedText style={[styles.statValue, { color }]}>
        {value}
      </ThemedText>
    </View>
  );
}

function ActivityPill({ label, color }: { label: string; color: string }) {
  return (
    <View style={[styles.pill, { backgroundColor: `${color}20`, borderColor: `${color}55`, borderWidth: 1 }]}>
      <ThemedText style={{ color, fontSize: 12, fontWeight: '700', fontFamily: MonoFont }}>{label}</ThemedText>
    </View>
  );
}

function TipCard({ tip }: { tip: FinancialTip }) {
  return (
    <View style={styles.tipCard}>
      <ThemedText style={styles.tipEmoji}>{tip.emoji}</ThemedText>
      <View style={styles.tipContent}>
        <ThemedText style={styles.tipTitle}>{tip.title}</ThemedText>
        <ThemedText style={styles.tipDesc}>{tip.description}</ThemedText>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Brand.bg },
  header: {
    paddingHorizontal: Spacing.four,
    paddingBottom: Spacing.three,
    backgroundColor: Brand.primary,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
  },
  headerContent: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  headerSub: { color: Brand.primarySubText, fontSize: 13, fontWeight: '600', fontFamily: MonoFont },
  headerTitle: { color: Brand.primaryText, fontSize: 22, lineHeight: 28, fontWeight: '700', fontFamily: MonoFont },
  closeBtn: {
    backgroundColor: 'rgba(0,0,0,0.12)',
    borderRadius: 20,
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeBtnText: { color: Brand.primaryText, fontSize: 15, fontWeight: '700' },
  scroll: { padding: Spacing.three, gap: Spacing.three },
  statsRow: { flexDirection: 'row', gap: Spacing.two },
  statCard: {
    flex: 1,
    backgroundColor: Brand.surface,
    borderWidth: 1,
    borderColor: Brand.borderSubtle,
    borderRadius: CARD_RADIUS,
    padding: Spacing.three,
    gap: 4,
  },
  statLabel: { fontSize: 11, color: Brand.muted, textTransform: 'uppercase', letterSpacing: 0.5, fontFamily: MonoFont },
  statValue: { fontSize: 20, fontWeight: '700', fontFamily: MonoFont },
  section: { gap: Spacing.two },
  sectionLabel: {
    color: Brand.primary,
    fontSize: 11,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    fontFamily: MonoFont,
  },
  card: {
    backgroundColor: Brand.surface,
    borderWidth: 1,
    borderColor: Brand.borderSubtle,
    borderRadius: CARD_RADIUS,
    padding: Spacing.three,
  },
  txList: { gap: Spacing.two + 2 },
  activityRow: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.one + 2 },
  pill: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
  },
  tipCard: {
    backgroundColor: Brand.surface,
    borderWidth: 1,
    borderColor: Brand.borderSubtle,
    borderRadius: CARD_RADIUS,
    padding: Spacing.three,
    flexDirection: 'row',
    gap: Spacing.two,
    alignItems: 'flex-start',
  },
  tipEmoji: { fontSize: 22, lineHeight: 28 },
  tipContent: { flex: 1, gap: 4 },
  tipTitle: { color: Brand.white, fontSize: 14, fontWeight: '700', fontFamily: MonoFont },
  tipDesc: { color: Brand.muted, fontSize: 13, lineHeight: 18, fontFamily: MonoFont },
});
