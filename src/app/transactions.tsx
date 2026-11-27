import { Ionicons } from '@expo/vector-icons';
import { useMemo, useState } from 'react';
import { FlatList, Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AddTransactionModal } from '@/components/finance/add-transaction-modal';
import { TransactionItem } from '@/components/finance/transaction-item';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import {
  Brand,
  CARD_RADIUS,
  MaxContentWidth,
  MonoFont,
  PILL_RADIUS,
  Spacing,
  TAB_BAR_BOTTOM_OFFSET,
  TAB_BAR_HEIGHT,
} from '@/constants/theme';
import { CATEGORIES, CategoryId, Transaction, TransactionType, useFinance } from '@/context/finance-context';

type FilterType = 'all' | TransactionType;
type DateFilter = 'today' | 'month' | 'year' | 'all';

const DATE_OPTIONS: { id: DateFilter; label: string }[] = [
  { id: 'today', label: 'Today' },
  { id: 'month', label: 'This Month' },
  { id: 'year', label: 'This Year' },
  { id: 'all', label: 'All Time' },
];

function matchesDateFilter(tx: Transaction, filter: DateFilter): boolean {
  if (filter === 'all') return true;
  const now = new Date();
  const d = new Date(tx.timestamp);
  if (filter === 'today') {
    const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
    return tx.timestamp >= startOfToday;
  }
  if (filter === 'month') {
    return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
  }
  return d.getFullYear() === now.getFullYear();
}

export default function TransactionsScreen() {
  const insets = useSafeAreaInsets();
  const { transactions, deleteTransaction } = useFinance();

  const [typeFilter, setTypeFilter] = useState<FilterType>('all');
  const [dateFilter, setDateFilter] = useState<DateFilter>('all');
  const [categoryFilter, setCategoryFilter] = useState<CategoryId | 'all'>('all');
  const [search, setSearch] = useState('');
  const [openDropdown, setOpenDropdown] = useState<'date' | 'category' | null>(null);
  const [addVisible, setAddVisible] = useState(false);
  const [editingTx, setEditingTx] = useState<Transaction | null>(null);

  const filtered = useMemo(() => {
    let list = transactions;
    if (typeFilter !== 'all') list = list.filter((t) => t.type === typeFilter);
    if (dateFilter !== 'all') list = list.filter((t) => matchesDateFilter(t, dateFilter));
    if (categoryFilter !== 'all') list = list.filter((t) => t.category === categoryFilter);
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(
        (t) => t.title.toLowerCase().includes(q) || t.category.toLowerCase().includes(q)
      );
    }
    return list;
  }, [transactions, typeFilter, dateFilter, categoryFilter, search]);

  const activeDateLabel = DATE_OPTIONS.find((o) => o.id === dateFilter)?.label ?? 'All Time';
  const activeCatLabel =
    categoryFilter === 'all'
      ? 'Categories'
      : CATEGORIES.find((c) => c.id === categoryFilter)?.label ?? 'Categories';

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
      {/* Fixed header */}
      <View style={[styles.header, { paddingTop: insets.top + Spacing.two }]}>
        <View style={[styles.inner, styles.headerContent]}>
          <ThemedText style={styles.title}>Transaction Log</ThemedText>
          <Pressable
            onPress={openAdd}
            style={({ pressed }) => [styles.addBtn, pressed && styles.pressed]}>
            <ThemedText style={styles.addBtnText}>+ Add</ThemedText>
          </Pressable>
        </View>

        {/* Search bar */}
        <View style={styles.inner}>
          <View style={styles.searchBox}>
            <Ionicons name="search" size={18} color={Brand.white} />
            <TextInput
              value={search}
              onChangeText={setSearch}
              placeholder="Search Transactions..."
              placeholderTextColor={Brand.muted}
              style={styles.searchInput}
            />
            {search.length > 0 && (
              <Pressable onPress={() => setSearch('')} hitSlop={8}>
                <Ionicons name="close-circle" size={16} color={Brand.muted} />
              </Pressable>
            )}
          </View>
        </View>

        {/* Type filter pills: All | Income | Expenses */}
        <View style={[styles.inner, styles.typeRow]}>
          {(['all', 'income', 'expense'] as const).map((f) => {
            const active = typeFilter === f;
            return (
              <Pressable
                key={f}
                onPress={() => setTypeFilter(f)}
                style={[
                  styles.typePill,
                  active ? styles.typePillActive : styles.typePillInactive,
                ]}>
                <ThemedText
                  style={[
                    styles.typePillText,
                    { color: active ? '#000000' : Brand.white },
                  ]}>
                  {f === 'all' ? 'All' : f === 'income' ? 'Income' : 'Expenses'}
                </ThemedText>
              </Pressable>
            );
          })}
          <ThemedText style={styles.countText}>{filtered.length}</ThemedText>
        </View>

        {/* Dropdown Triggers Row (matches Figma dropdown menus) */}
        <View style={[styles.inner, styles.dropdownRow]}>
          {/* Date Dropdown */}
          <View style={styles.dropdownContainer}>
            <Pressable
              onPress={() => setOpenDropdown(openDropdown === 'date' ? null : 'date')}
              style={styles.dropdownTrigger}>
              <ThemedText numberOfLines={1} style={styles.dropdownTriggerText}>
                {activeDateLabel}
              </ThemedText>
              <Ionicons
                name={openDropdown === 'date' ? 'chevron-up' : 'chevron-down'}
                size={16}
                color="#2B2B2B"
              />
            </Pressable>

            {openDropdown === 'date' && (
              <View style={styles.dropdownMenu}>
                {DATE_OPTIONS.map((opt) => {
                  const selected = dateFilter === opt.id;
                  return (
                    <Pressable
                      key={opt.id}
                      onPress={() => {
                        setDateFilter(opt.id);
                        setOpenDropdown(null);
                      }}
                      style={[
                        styles.dropdownOption,
                        selected && styles.dropdownOptionSelected,
                      ]}>
                      <ThemedText
                        style={[
                          styles.dropdownOptionText,
                          selected && styles.dropdownOptionTextSelected,
                        ]}>
                        {opt.label}
                      </ThemedText>
                    </Pressable>
                  );
                })}
              </View>
            )}
          </View>

          {/* Category Dropdown */}
          <View style={styles.dropdownContainer}>
            <Pressable
              onPress={() => setOpenDropdown(openDropdown === 'category' ? null : 'category')}
              style={styles.dropdownTrigger}>
              <ThemedText numberOfLines={1} style={styles.dropdownTriggerText}>
                {activeCatLabel}
              </ThemedText>
              <Ionicons
                name={openDropdown === 'category' ? 'chevron-up' : 'chevron-down'}
                size={16}
                color="#2B2B2B"
              />
            </Pressable>

            {openDropdown === 'category' && (
              <ScrollView style={styles.dropdownMenuScroll} nestedScrollEnabled>
                <Pressable
                  onPress={() => {
                    setCategoryFilter('all');
                    setOpenDropdown(null);
                  }}
                  style={[
                    styles.dropdownOption,
                    categoryFilter === 'all' && styles.dropdownOptionSelected,
                  ]}>
                  <ThemedText
                    style={[
                      styles.dropdownOptionText,
                      categoryFilter === 'all' && styles.dropdownOptionTextSelected,
                    ]}>
                    All Categories
                  </ThemedText>
                </Pressable>
                {CATEGORIES.map((cat) => {
                  const selected = categoryFilter === cat.id;
                  return (
                    <Pressable
                      key={cat.id}
                      onPress={() => {
                        setCategoryFilter(cat.id);
                        setOpenDropdown(null);
                      }}
                      style={[
                        styles.dropdownOption,
                        selected && styles.dropdownOptionSelected,
                      ]}>
                      <ThemedText
                        style={[
                          styles.dropdownOptionText,
                          selected && styles.dropdownOptionTextSelected,
                        ]}>
                        {cat.label}
                      </ThemedText>
                    </Pressable>
                  );
                })}
              </ScrollView>
            )}
          </View>
        </View>
      </View>

      {/* Tap backdrop to close dropdown when open */}
      {openDropdown !== null && (
        <Pressable
          style={styles.dropdownBackdrop}
          onPress={() => setOpenDropdown(null)}
        />
      )}

      <FlatList
        data={filtered}
        keyExtractor={(t) => t.id}
        renderItem={({ item }) => (
          <TransactionItem
            transaction={item}
            onDelete={deleteTransaction}
            onEdit={openEdit}
          />
        )}
        contentContainerStyle={[styles.list, { paddingBottom: bottomPad }]}
        ListEmptyComponent={
          <View style={styles.empty}>
            <ThemedText style={styles.emptyTitle}>No transactions found</ThemedText>
            <ThemedText style={styles.emptySub}>
              {search ? 'Try a different search term or filter.' : 'Tap "+ Add" to log your first one.'}
            </ThemedText>
          </View>
        }
      />

      <AddTransactionModal
        visible={addVisible}
        onClose={() => { setAddVisible(false); setEditingTx(null); }}
        editingTransaction={editingTx}
      />
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: Brand.bg },
  header: { paddingBottom: Spacing.two, gap: 12, zIndex: 20 },
  inner: { paddingHorizontal: Spacing.three, maxWidth: MaxContentWidth, width: '100%', alignSelf: 'center' },
  headerContent: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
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
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: Brand.surface,
    borderRadius: 24,
    paddingHorizontal: 14,
    height: 38,
  },
  searchInput: {
    flex: 1,
    fontSize: 13,
    color: Brand.white,
    fontFamily: MonoFont,
    paddingVertical: 0,
  },
  typeRow: { flexDirection: 'row', gap: 10, alignItems: 'center' },
  typePill: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: PILL_RADIUS,
    borderWidth: 1,
  },
  typePillActive: {
    backgroundColor: Brand.white,
    borderColor: Brand.white,
  },
  typePillInactive: {
    backgroundColor: 'transparent',
    borderColor: Brand.white,
  },
  typePillText: {
    fontSize: 12,
    fontWeight: '400',
    fontFamily: MonoFont,
  },
  countText: {
    marginLeft: 'auto',
    fontSize: 12,
    color: Brand.muted,
    fontFamily: MonoFont,
  },
  dropdownRow: {
    flexDirection: 'row',
    gap: 12,
    zIndex: 30,
  },
  dropdownContainer: {
    position: 'relative',
    zIndex: 30,
  },
  dropdownTrigger: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    backgroundColor: Brand.white,
    borderRadius: CARD_RADIUS,
    paddingHorizontal: 14,
    paddingVertical: 8,
    minWidth: 125,
  },
  dropdownTriggerText: {
    fontSize: 12,
    color: '#2B2B2B',
    fontWeight: '500',
    fontFamily: MonoFont,
  },
  dropdownMenu: {
    position: 'absolute',
    top: 40,
    left: 0,
    minWidth: 145,
    backgroundColor: Brand.white,
    borderRadius: CARD_RADIUS,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.25,
    shadowRadius: 10,
    elevation: 12,
    zIndex: 40,
  },
  dropdownMenuScroll: {
    position: 'absolute',
    top: 40,
    left: 0,
    minWidth: 165,
    maxHeight: 220,
    backgroundColor: Brand.white,
    borderRadius: CARD_RADIUS,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.25,
    shadowRadius: 10,
    elevation: 12,
    zIndex: 40,
  },
  dropdownOption: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    backgroundColor: Brand.white,
  },
  dropdownOptionSelected: {
    backgroundColor: Brand.primary,
  },
  dropdownOptionText: {
    fontSize: 12,
    color: '#2B2B2B',
    fontFamily: MonoFont,
  },
  dropdownOptionTextSelected: {
    color: '#000000',
    fontWeight: '600',
  },
  dropdownBackdrop: {
    ...StyleSheet.absoluteFill,
    zIndex: 10,
  },
  list: { paddingHorizontal: Spacing.three, paddingTop: Spacing.two, gap: Spacing.two + 4, alignItems: 'stretch' },
  empty: {
    padding: 40,
    borderRadius: CARD_RADIUS,
    borderWidth: 1,
    borderColor: Brand.borderSubtle,
    backgroundColor: Brand.surface,
    alignItems: 'center',
    gap: Spacing.two,
    marginTop: Spacing.four,
  },
  emptyTitle: { fontSize: 15, fontWeight: '600', color: Brand.white, fontFamily: MonoFont },
  emptySub: { fontSize: 13, color: Brand.muted, textAlign: 'center', fontFamily: MonoFont },
});
