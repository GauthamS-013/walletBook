import { useMemo } from 'react';
import { StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Brand, MonoFont, Spacing } from '@/constants/theme';
import {
  formatCurrency,
  getLast6MonthKeys,
  getMonthKey,
  getMonthLabel,
  Transaction,
} from '@/context/finance-context';

interface MonthlyTrendProps {
  transactions: Transaction[];
}

interface MonthData {
  key: string;
  label: string;
  income: number;
  expense: number;
}

export function MonthlyTrend({ transactions }: MonthlyTrendProps) {
  const monthlyData = useMemo<MonthData[]>(() => {
    const keys = getLast6MonthKeys();
    const data: MonthData[] = keys.map((key) => ({
      key,
      label: getMonthLabel(key),
      income: 0,
      expense: 0,
    }));

    for (const tx of transactions) {
      const key = getMonthKey(tx.timestamp);
      const month = data.find((m) => m.key === key);
      if (!month) continue;
      if (tx.type === 'income') month.income += tx.amount;
      else month.expense += tx.amount;
    }

    return data;
  }, [transactions]);

  const maxValue = Math.max(...monthlyData.flatMap((m) => [m.income, m.expense]), 1);

  if (transactions.length === 0) {
    return (
      <View style={styles.empty}>
        <ThemedText style={styles.emptyText}>Add transactions to see your 6-month trend</ThemedText>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Legend */}
      <View style={styles.legend}>
        <View style={styles.legendItem}>
          <View style={[styles.legendDot, { backgroundColor: Brand.income }]} />
          <ThemedText style={styles.legendText}>Income</ThemedText>
        </View>
        <View style={styles.legendItem}>
          <View style={[styles.legendDot, { backgroundColor: Brand.expense }]} />
          <ThemedText style={styles.legendText}>Expenses</ThemedText>
        </View>
      </View>

      {/* Bars */}
      <View style={styles.chart}>
        {monthlyData.map((m) => {
          const incomeH = maxValue > 0 ? (m.income / maxValue) * 100 : 0;
          const expenseH = maxValue > 0 ? (m.expense / maxValue) * 100 : 0;
          return (
            <View key={m.key} style={styles.monthCol}>
              <View style={styles.barGroup}>
                <View style={styles.barWrapper}>
                  {incomeH > 0 && (
                    <View
                      style={[styles.bar, { height: `${incomeH}%`, backgroundColor: Brand.income }]}
                    />
                  )}
                </View>
                <View style={styles.barWrapper}>
                  {expenseH > 0 && (
                    <View
                      style={[styles.bar, { height: `${expenseH}%`, backgroundColor: Brand.expense }]}
                    />
                  )}
                </View>
              </View>
              <ThemedText style={styles.monthLabel}>
                {m.label}
              </ThemedText>
            </View>
          );
        })}
      </View>

      {/* Totals for current month */}
      {(() => {
        const current = monthlyData[monthlyData.length - 1];
        return (
          <View style={styles.currentMonth}>
            <ThemedText style={styles.legendText}>
              This month:{' '}
              <ThemedText style={[styles.legendText, { color: Brand.income, fontWeight: '700' }]}>
                +{formatCurrency(current.income)}
              </ThemedText>
              {'  '}
              <ThemedText style={[styles.legendText, { color: Brand.expense, fontWeight: '700' }]}>
                −{formatCurrency(current.expense)}
              </ThemedText>
            </ThemedText>
          </View>
        );
      })()}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: Spacing.two,
  },
  legend: {
    flexDirection: 'row',
    gap: Spacing.three,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  legendDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  legendText: {
    fontSize: 12,
    color: Brand.muted,
    fontFamily: MonoFont,
  },
  chart: {
    flexDirection: 'row',
    height: 120,
    alignItems: 'flex-end',
    gap: 4,
  },
  monthCol: {
    flex: 1,
    alignItems: 'center',
    gap: 4,
    height: '100%',
    justifyContent: 'flex-end',
  },
  barGroup: {
    flexDirection: 'row',
    gap: 2,
    alignItems: 'flex-end',
    height: 100,
  },
  barWrapper: {
    width: 10,
    height: '100%',
    justifyContent: 'flex-end',
  },
  bar: {
    borderRadius: 3,
    minHeight: 4,
  },
  monthLabel: {
    fontSize: 10,
    textAlign: 'center',
    color: Brand.muted,
    fontFamily: MonoFont,
  },
  currentMonth: {
    paddingTop: 4,
  },
  empty: {
    padding: Spacing.four,
    alignItems: 'center',
  },
  emptyText: {
    textAlign: 'center',
    color: Brand.muted,
    fontSize: 13,
    fontFamily: MonoFont,
  },
});
