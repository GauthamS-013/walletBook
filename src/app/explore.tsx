import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { CategoryBars } from '@/components/charts/category-bars';
import { MonthlyTrend } from '@/components/charts/monthly-trend';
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
import { formatCurrency, getMonthKey, useFinance } from '@/context/finance-context';

export default function AnalyticsScreen() {
  const insets = useSafeAreaInsets();
  const { transactions, activeProfile, totalIncome, totalExpense, balance } = useFinance();
  const [wrappedVisible, setWrappedVisible] = useState(false);
  const [wrappedPeriod, setWrappedPeriod] = useState<'month' | 'year'>('month');

  const thisMonthKey = getMonthKey(Date.now());
  const thisMonthTxs = transactions.filter((t) => getMonthKey(t.timestamp) === thisMonthKey);
  const thisMonthIncome = thisMonthTxs.filter((t) => t.type === 'income').reduce((s, t) => s + t.amount, 0);
  const thisMonthExpense = thisMonthTxs.filter((t) => t.type === 'expense').reduce((s, t) => s + t.amount, 0);
  const savingsRate =
    thisMonthIncome > 0 ? Math.round(((thisMonthIncome - thisMonthExpense) / thisMonthIncome) * 100) : 0;

  const incomeRatio =
    totalIncome + totalExpense > 0
      ? Math.round((totalIncome / (totalIncome + totalExpense)) * 100)
      : 50;

  const bottomPad = Math.max(insets.bottom, TAB_BAR_BOTTOM_OFFSET) + TAB_BAR_HEIGHT + Spacing.four;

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
          <View>
            <ThemedText style={styles.profileSub}>{activeProfile.name}</ThemedText>
            <ThemedText style={styles.title}>Charts & Insights</ThemedText>
          </View>

          {/* This month KPIs */}
          <View style={styles.kpiRow}>
            <View style={styles.kpiCard}>
              <ThemedText style={styles.kpiLabel}>Savings Rate</ThemedText>
              <ThemedText
                style={[
                  styles.kpiValue,
                  { color: savingsRate >= 20 ? Brand.income : savingsRate >= 10 ? Brand.primary : Brand.expense },
                ]}>
                {savingsRate}%
              </ThemedText>
              <ThemedText style={styles.kpiSub}>this month</ThemedText>
            </View>

            <View style={styles.kpiCard}>
              <ThemedText style={styles.kpiLabel}>Net Cashflow</ThemedText>
              <ThemedText
                style={[
                  styles.kpiValue,
                  { color: balance >= 0 ? Brand.income : Brand.expense },
                ]}>
                {balance >= 0 ? '+' : '−'}{formatCurrency(Math.abs(balance))}
              </ThemedText>
              <ThemedText style={styles.kpiSub}>all time</ThemedText>
            </View>
          </View>

          {/* Income vs Expense bar */}
          <View style={styles.card}>
            <ThemedText style={styles.cardTitle}>Income vs. Expenses (All Time)</ThemedText>
            <View style={styles.barTrack}>
              <View style={[styles.incomeBar, { width: `${incomeRatio}%` }]} />
              <View style={[styles.expenseBar, { width: `${100 - incomeRatio}%` }]} />
            </View>
            <View style={styles.legendRow}>
              <ThemedText style={[styles.legendText, { color: Brand.income }]}>
                +{formatCurrency(totalIncome)}
              </ThemedText>
              <ThemedText style={[styles.legendText, { color: Brand.expense }]}>
                −{formatCurrency(totalExpense)}
              </ThemedText>
            </View>
          </View>

          {/* 6-month trend */}
          <View style={styles.card}>
            <ThemedText style={styles.cardTitle}>6-Month Trend</ThemedText>
            <MonthlyTrend transactions={transactions} />
          </View>

          {/* Category breakdown */}
          <View style={styles.card}>
            <ThemedText style={styles.cardTitle}>Spending by Category</ThemedText>
            <CategoryBars transactions={transactions} />
          </View>

          {/* Wrapped shortcuts */}
          <View style={styles.wrappedRow}>
            <Pressable
              onPress={() => { setWrappedPeriod('month'); setWrappedVisible(true); }}
              style={({ pressed }) => [styles.wrappedBtnPrimary, pressed && styles.pressed]}>
              <ThemedText style={styles.wrappedBtnPrimaryText}>Monthly Wrap</ThemedText>
              <ThemedText style={styles.wrappedBtnPrimaryArrow}>{'>'}</ThemedText>
            </Pressable>

            <Pressable
              onPress={() => { setWrappedPeriod('year'); setWrappedVisible(true); }}
              style={({ pressed }) => [styles.wrappedBtnSecondary, pressed && styles.pressed]}>
              <ThemedText style={styles.wrappedBtnSecondaryText}>Year in Review</ThemedText>
              <ThemedText style={styles.wrappedBtnSecondaryArrow}>{'>'}</ThemedText>
            </Pressable>
          </View>
        </View>
      </ScrollView>

      <WrappedModal visible={wrappedVisible} onClose={() => setWrappedVisible(false)} period={wrappedPeriod} />
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: Brand.bg },
  scroll: { paddingHorizontal: Spacing.three, alignItems: 'center' },
  inner: { width: '100%', maxWidth: MaxContentWidth, gap: Spacing.three },
  profileSub: { fontSize: 13, color: Brand.primary, fontWeight: '600', fontFamily: MonoFont },
  title: { fontSize: 24, lineHeight: 30, fontWeight: '700', color: Brand.white, fontFamily: MonoFont },
  kpiRow: { flexDirection: 'row', gap: Spacing.two },
  kpiCard: {
    flex: 1,
    padding: Spacing.three,
    borderRadius: CARD_RADIUS,
    backgroundColor: Brand.surface,
    borderWidth: 1,
    borderColor: Brand.borderSubtle,
    gap: 4,
  },
  kpiLabel: { fontSize: 12, color: Brand.muted, fontFamily: MonoFont },
  kpiValue: { fontSize: 20, lineHeight: 26, fontWeight: '700', fontFamily: MonoFont },
  kpiSub: { fontSize: 11, color: Brand.muted, fontFamily: MonoFont },
  card: {
    padding: Spacing.three,
    borderRadius: CARD_RADIUS,
    backgroundColor: Brand.surface,
    borderWidth: 1,
    borderColor: Brand.borderSubtle,
    gap: Spacing.three,
  },
  cardTitle: { fontSize: 15, fontWeight: '700', color: Brand.white, fontFamily: MonoFont },
  barTrack: {
    height: 10,
    borderRadius: 5,
    overflow: 'hidden',
    flexDirection: 'row',
    backgroundColor: 'rgba(255,255,255,0.1)',
  },
  incomeBar: { backgroundColor: Brand.income, height: '100%' },
  expenseBar: { backgroundColor: Brand.expense, height: '100%' },
  legendRow: { flexDirection: 'row', justifyContent: 'space-between' },
  legendText: { fontSize: 13, fontWeight: '600', fontFamily: MonoFont },
  wrappedRow: { flexDirection: 'row', gap: Spacing.two },
  wrappedBtnPrimary: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: Brand.primary,
    padding: Spacing.three,
    borderRadius: CARD_RADIUS,
  },
  wrappedBtnPrimaryText: { color: Brand.primaryText, fontSize: 14, fontWeight: '700', fontFamily: MonoFont },
  wrappedBtnPrimaryArrow: { color: Brand.primarySubText, fontSize: 16, fontWeight: '700', fontFamily: MonoFont },
  wrappedBtnSecondary: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: Brand.surface,
    borderWidth: 1,
    borderColor: Brand.primary,
    padding: Spacing.three,
    borderRadius: CARD_RADIUS,
  },
  wrappedBtnSecondaryText: { color: Brand.primary, fontSize: 14, fontWeight: '700', fontFamily: MonoFont },
  wrappedBtnSecondaryArrow: { color: Brand.primary, fontSize: 16, fontWeight: '700', fontFamily: MonoFont },
  pressed: { opacity: 0.78 },
});
