import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Brand, CARD_RADIUS, MonoFont, Spacing } from '@/constants/theme';
import { formatCurrency, formatDate, getCategoryMeta, Transaction } from '@/context/finance-context';

interface TransactionItemProps {
  transaction: Transaction;
  onDelete?: (id: string) => void;
  onEdit?: (transaction: Transaction) => void;
}

export function TransactionItem({ transaction, onDelete, onEdit }: TransactionItemProps) {
  const category = getCategoryMeta(transaction.category);
  const isIncome = transaction.type === 'income';

  return (
    <View style={styles.container}>
      <View style={styles.iconBox}>
        <Ionicons
          name={category.icon as any}
          size={28}
          color={Brand.white}
        />
      </View>

      <View style={styles.details}>
        <ThemedText numberOfLines={1} style={styles.title}>
          {transaction.title}
        </ThemedText>
        <ThemedText numberOfLines={1} style={styles.category}>
          {category.label}
        </ThemedText>
      </View>

      <View style={styles.amountCol}>
        <ThemedText
          style={[styles.amount, { color: isIncome ? Brand.income : Brand.expense }]}>
          {isIncome ? '+' : '-'}{formatCurrency(transaction.amount)}
        </ThemedText>
        <ThemedText style={styles.date}>
          {formatDate(transaction.timestamp)}
        </ThemedText>
      </View>

      {(onDelete || onEdit) && (
        <View style={styles.actionsCol}>
          {onDelete && (
            <Pressable
              onPress={() => onDelete(transaction.id)}
              hitSlop={8}
              style={({ pressed }) => [styles.actionBtn, pressed && styles.pressed]}>
              <Ionicons name="close" size={14} color={Brand.white} />
            </Pressable>
          )}
          {onEdit && (
            <Pressable
              onPress={() => onEdit(transaction)}
              hitSlop={8}
              style={({ pressed }) => [styles.actionBtn, pressed && styles.pressed]}>
              <Ionicons name="pencil" size={13} color={Brand.muted} />
            </Pressable>
          )}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.three,
    paddingVertical: 12,
    borderRadius: CARD_RADIUS,
    borderWidth: 1,
    borderColor: Brand.primary,
    backgroundColor: 'transparent',
    gap: 12,
  },
  iconBox: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  details: {
    flex: 1,
    gap: 3,
  },
  title: {
    fontSize: 16,
    lineHeight: 20,
    fontWeight: '600',
    color: Brand.white,
    fontFamily: MonoFont,
  },
  category: {
    fontSize: 12,
    lineHeight: 16,
    fontWeight: '300',
    color: Brand.primary,
    fontFamily: MonoFont,
  },
  amountCol: {
    alignItems: 'flex-end',
    gap: 3,
  },
  amount: {
    fontSize: 13,
    fontWeight: '500',
    fontFamily: MonoFont,
  },
  date: {
    fontSize: 11,
    fontWeight: '300',
    color: Brand.muted,
    fontFamily: MonoFont,
  },
  actionsCol: {
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    marginLeft: 4,
  },
  actionBtn: {
    padding: 2,
  },
  pressed: {
    opacity: 0.55,
  },
});
