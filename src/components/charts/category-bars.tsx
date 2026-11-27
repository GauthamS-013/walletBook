import { Ionicons } from '@expo/vector-icons';
import { useMemo } from 'react';
import { StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Brand, MonoFont, Spacing } from '@/constants/theme';
import {
  formatCurrency,
  getCategoryMeta,
  Transaction,
} from '@/context/finance-context';

interface CategoryBarsProps {
  transactions: Transaction[];
}

export function CategoryBars({ transactions }: CategoryBarsProps) {
  const data = useMemo(() => {
    const totals = new Map<string, number>();
    let total = 0;
    for (const tx of transactions) {
      if (tx.type !== 'expense') continue;
      totals.set(tx.category, (totals.get(tx.category) ?? 0) + tx.amount);
      total += tx.amount;
    }
    return Array.from(totals.entries())
      .map(([id, amount]) => ({
        meta: getCategoryMeta(id as any),
        amount,
        percent: total > 0 ? (amount / total) * 100 : 0,
      }))
      .sort((a, b) => b.amount - a.amount)
      .slice(0, 7);
  }, [transactions]);

  if (data.length === 0) {
    return (
      <View style={styles.empty}>
        <ThemedText style={styles.emptyText}>No expense data yet</ThemedText>
      </View>
    );
  }

  return (
    <View style={styles.list}>
      {data.map(({ meta, amount, percent }) => (
        <View key={meta.id} style={styles.row}>
          <View style={styles.labelRow}>
            <Ionicons name={meta.icon as any} size={15} color={Brand.white} />
            <ThemedText style={styles.catLabel} numberOfLines={1}>
              {meta.label}
            </ThemedText>
            <ThemedText style={styles.catAmount}>
              {formatCurrency(amount)} ({Math.round(percent)}%)
            </ThemedText>
          </View>
          <View style={styles.track}>
            <View
              style={[
                styles.fill,
                { width: `${Math.max(percent, 2)}%` },
              ]}
            />
          </View>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  list: {
    gap: Spacing.two + 4,
  },
  row: {
    gap: 6,
  },
  labelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  catLabel: {
    flex: 1,
    fontSize: 13,
    fontWeight: '600',
    color: Brand.white,
    fontFamily: MonoFont,
  },
  catAmount: {
    fontSize: 12,
    color: Brand.muted,
    fontFamily: MonoFont,
  },
  track: {
    height: 8,
    borderRadius: 4,
    backgroundColor: 'rgba(255,255,255,0.10)',
    flexDirection: 'row',
    alignItems: 'center',
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    borderRadius: 4,
    backgroundColor: Brand.primary,
  },
  empty: {
    padding: Spacing.four,
    borderRadius: 12,
    alignItems: 'center',
  },
  emptyText: {
    textAlign: 'center',
    color: Brand.muted,
    fontSize: 13,
    fontFamily: MonoFont,
  },
});
