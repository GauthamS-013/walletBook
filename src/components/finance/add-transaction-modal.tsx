import { useEffect, useState } from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  TextInput,
  View,
} from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Brand, CARD_RADIUS, CHIP_RADIUS, MonoFont, PILL_RADIUS, Spacing } from '@/constants/theme';
import {
  CATEGORIES,
  CategoryId,
  Transaction,
  TransactionType,
  useFinance,
} from '@/context/finance-context';

interface AddTransactionModalProps {
  visible: boolean;
  onClose: () => void;
  editingTransaction?: Transaction | null;
}

export function AddTransactionModal({
  visible,
  onClose,
  editingTransaction,
}: AddTransactionModalProps) {
  const { addTransaction, updateTransaction } = useFinance();

  const isEditing = Boolean(editingTransaction);

  const [type, setType] = useState<TransactionType>('expense');
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState<CategoryId>('shopping');
  const [error, setError] = useState('');

  useEffect(() => {
    if (visible) {
      if (editingTransaction) {
        setType(editingTransaction.type);
        setTitle(editingTransaction.title);
        setAmount(String(editingTransaction.amount));
        setCategory(editingTransaction.category);
      } else {
        setType('expense');
        setTitle('');
        setAmount('');
        setCategory('shopping');
      }
      setError('');
    }
  }, [visible, editingTransaction]);

  const availableCategories = CATEGORIES.filter(
    (c) => c.type === type || c.type === 'both'
  );

  const handleTypeChange = (nextType: TransactionType) => {
    setType(nextType);
    if (!availableCategories.some((c) => c.id === category)) {
      setCategory(nextType === 'income' ? 'salary' : 'shopping');
    } else if (nextType === 'income' && category !== 'salary' && category !== 'freelance' && category !== 'other') {
      setCategory('salary');
    } else if (nextType === 'expense' && (category === 'salary' || category === 'freelance')) {
      setCategory('shopping');
    }
  };

  const handleSave = () => {
    const parsed = parseFloat(amount.replace(/[^0-9.]/g, ''));
    if (!title.trim()) { setError('Please enter a description.'); return; }
    if (Number.isNaN(parsed) || parsed <= 0) { setError('Please enter a valid amount > 0.'); return; }

    if (editingTransaction) {
      updateTransaction(editingTransaction.id, {
        title: title.trim(),
        amount: parsed,
        type,
        category,
      });
    } else {
      addTransaction({
        title: title.trim(),
        amount: parsed,
        type,
        category,
      });
    }

    setError('');
    onClose();
  };

  const handleCancel = () => { setError(''); onClose(); };

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={handleCancel}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.backdrop}>
        <View style={styles.sheet}>
          <View style={styles.header}>
            <ThemedText style={styles.sheetTitle}>
              {isEditing ? 'Edit Transaction' : 'New Transaction'}
            </ThemedText>
            <Pressable onPress={handleCancel} hitSlop={8}>
              <ThemedText style={styles.cancelText}>Cancel</ThemedText>
            </Pressable>
          </View>

          {/* Type toggle */}
          <View style={styles.segmented}>
            {(['expense', 'income'] as const).map((item) => {
              const active = type === item;
              const activeBg = item === 'expense' ? Brand.expense : Brand.income;
              return (
                <Pressable
                  key={item}
                  onPress={() => handleTypeChange(item)}
                  style={[styles.segmentBtn, active && { backgroundColor: activeBg }]}>
                  <ThemedText
                    style={[
                      styles.segmentText,
                      { color: active ? '#000000' : Brand.muted },
                    ]}>
                    {item === 'expense' ? 'Expense' : 'Income'}
                  </ThemedText>
                </Pressable>
              );
            })}
          </View>

          {/* Amount */}
          <View style={styles.field}>
            <ThemedText style={styles.fieldLabel}>Amount (₹)</ThemedText>
            <TextInput
              value={amount}
              onChangeText={(t) => { setAmount(t); if (error) setError(''); }}
              placeholder="0"
              placeholderTextColor={Brand.muted}
              keyboardType="decimal-pad"
              style={[styles.input, { fontSize: 24, fontWeight: '700' }]}
            />
          </View>

          {/* Description */}
          <View style={styles.field}>
            <ThemedText style={styles.fieldLabel}>Description</ThemedText>
            <TextInput
              value={title}
              onChangeText={(t) => { setTitle(t); if (error) setError(''); }}
              placeholder={type === 'expense' ? 'e.g. Clothes, Supermarket' : 'e.g. Salary, Freelance'}
              placeholderTextColor={Brand.muted}
              style={styles.input}
            />
          </View>

          {/* Category */}
          <View style={styles.field}>
            <ThemedText style={styles.fieldLabel}>Category</ThemedText>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.categoryList}>
              {availableCategories.map((cat) => {
                const selected = category === cat.id;
                return (
                  <Pressable
                    key={cat.id}
                    onPress={() => setCategory(cat.id)}
                    style={[
                      styles.categoryChip,
                      selected
                        ? { backgroundColor: Brand.primary, borderColor: Brand.primary }
                        : { backgroundColor: Brand.surface, borderColor: Brand.borderSubtle },
                    ]}>
                    <ThemedText
                      style={[
                        styles.catText,
                        { color: selected ? Brand.primaryText : Brand.white },
                      ]}>
                      {cat.label}
                    </ThemedText>
                  </Pressable>
                );
              })}
            </ScrollView>
          </View>

          {error ? <ThemedText style={styles.errorText}>{error}</ThemedText> : null}

          <Pressable
            onPress={handleSave}
            style={({ pressed }) => [
              styles.saveBtn,
              pressed && styles.pressed,
            ]}>
            <ThemedText style={styles.saveBtnText}>
              {isEditing ? 'Save Changes' : type === 'expense' ? 'Log Expense' : 'Add Income'}
            </ThemedText>
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(0,0,0,0.65)' },
  sheet: {
    backgroundColor: Brand.bg,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    borderTopWidth: 1,
    borderColor: Brand.borderSubtle,
    padding: Spacing.four,
    paddingBottom: Spacing.six,
    gap: Spacing.three,
  },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  sheetTitle: { fontSize: 22, lineHeight: 28, fontWeight: '700', color: Brand.white, fontFamily: MonoFont },
  cancelText: { fontSize: 14, color: Brand.muted, fontFamily: MonoFont },
  segmented: {
    flexDirection: 'row',
    borderRadius: CHIP_RADIUS,
    backgroundColor: Brand.surface,
    padding: 4,
    gap: 4,
  },
  segmentBtn: { flex: 1, paddingVertical: 10, borderRadius: 10, alignItems: 'center' },
  segmentText: { fontSize: 14, fontWeight: '700', fontFamily: MonoFont },
  field: { gap: 6 },
  fieldLabel: { fontSize: 12, color: Brand.muted, fontWeight: '600', fontFamily: MonoFont },
  input: {
    borderRadius: CARD_RADIUS - 4,
    paddingHorizontal: Spacing.three,
    paddingVertical: 12,
    fontSize: 15,
    color: Brand.white,
    backgroundColor: Brand.surface,
    borderWidth: 1,
    borderColor: Brand.borderSubtle,
    fontFamily: MonoFont,
  },
  categoryList: { gap: Spacing.two, paddingVertical: 2 },
  categoryChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: PILL_RADIUS,
    borderWidth: 1,
  },
  catText: { fontSize: 13, fontWeight: '600', fontFamily: MonoFont },
  errorText: { color: Brand.expense, fontSize: 13, fontFamily: MonoFont },
  saveBtn: {
    backgroundColor: Brand.primary,
    borderRadius: CARD_RADIUS,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: Spacing.one,
  },
  saveBtnText: { color: Brand.primaryText, fontSize: 16, fontWeight: '700', fontFamily: MonoFont },
  pressed: { opacity: 0.8 },
});
