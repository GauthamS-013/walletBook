import * as Haptics from 'expo-haptics';
import React, { createContext, useContext, useMemo, useState } from 'react';

// ─── Types ───────────────────────────────────────────────────────────────────

export type TransactionType = 'income' | 'expense';

export type CategoryId =
  | 'food'
  | 'transport'
  | 'shopping'
  | 'bills'
  | 'entertainment'
  | 'health'
  | 'salary'
  | 'freelance'
  | 'other';

export interface CategoryMeta {
  id: CategoryId;
  label: string;
  emoji: string;
  icon: string; // Ionicons name
  color: string;
  type: TransactionType | 'both';
}

export interface Transaction {
  id: string;
  title: string;
  amount: number;
  type: TransactionType;
  category: CategoryId;
  timestamp: number; // Unix ms — used for sorting and monthly grouping
}

export interface Profile {
  id: string;
  name: string;
  emoji: string;
  color: string;
  transactions: Transaction[];
}

// ─── Constants ───────────────────────────────────────────────────────────────

export const CATEGORIES: CategoryMeta[] = [
  { id: 'food', label: 'Food & Dining', emoji: '🍔', icon: 'fast-food', color: '#BBFF3D', type: 'expense' },
  { id: 'transport', label: 'Transport', emoji: '🚕', icon: 'car', color: '#BBFF3D', type: 'expense' },
  { id: 'shopping', label: 'Shopping', emoji: '🛒', icon: 'cart', color: '#BBFF3D', type: 'expense' },
  { id: 'bills', label: 'Bills & Utilities', emoji: '⚡', icon: 'flash', color: '#BBFF3D', type: 'expense' },
  { id: 'entertainment', label: 'Entertainment', emoji: '🎬', icon: 'film', color: '#BBFF3D', type: 'expense' },
  { id: 'health', label: 'Health', emoji: '💊', icon: 'medkit', color: '#BBFF3D', type: 'expense' },
  { id: 'salary', label: 'Salary', emoji: '💼', icon: 'document-text', color: '#BBFF3D', type: 'income' },
  { id: 'freelance', label: 'Freelance', emoji: '💻', icon: 'laptop', color: '#BBFF3D', type: 'income' },
  { id: 'other', label: 'Other', emoji: '📌', icon: 'pricetag', color: '#BBFF3D', type: 'both' },
];

export const PROFILE_COLORS = [
  '#BBFF3D', '#3CF832', '#60A5FA', '#F59E0B', '#EC4899', '#A78BFA', '#2DD4BF',
];
export const PROFILE_EMOJIS = ['👤', '👨‍👩‍👧‍👦', '💼', '🏠', '❤️', '⭐', '🌟'];

// ─── Date & formatting helpers ────────────────────────────────────────────────

export function formatDate(timestamp: number): string {
  const now = new Date();
  const d = new Date(timestamp);
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const startOfYesterday = startOfToday - 86_400_000;

  if (timestamp >= startOfToday) return 'Today';
  if (timestamp >= startOfYesterday) return 'Yesterday';

  const dd = String(d.getDate()).padStart(2, '0');
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const yyyy = d.getFullYear();
  return `${dd}/${mm}/${yyyy}`;
}

export function getMonthKey(timestamp: number): string {
  const d = new Date(timestamp);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
}

export function getMonthLabel(key: string): string {
  const [year, month] = key.split('-').map(Number);
  return new Date(year, month - 1, 1).toLocaleDateString('en-US', { month: 'short' });
}

export function getLast6MonthKeys(): string[] {
  const keys: string[] = [];
  const now = new Date();
  for (let i = 5; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    keys.push(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`);
  }
  return keys;
}

export function formatCurrency(amount: number, showDecimals = false): string {
  const abs = Math.abs(amount);
  const formatted = abs.toLocaleString('en-IN', {
    minimumFractionDigits: showDecimals ? 2 : 0,
    maximumFractionDigits: showDecimals ? 2 : 0,
  });
  return `₹ ${formatted}`;
}

export function getCategoryMeta(id: CategoryId): CategoryMeta {
  return CATEGORIES.find((c) => c.id === id) ?? CATEGORIES[CATEGORIES.length - 1];
}

// ─── Initial profile (fresh install) ──────────────────────────────────────────

const INITIAL_PROFILES: Profile[] = [
  { id: 'personal', name: 'Personal', emoji: '👤', color: '#BBFF3D', transactions: [] },
];

// ─── Context ──────────────────────────────────────────────────────────────────

interface FinanceContextValue {
  // Profiles
  profiles: Profile[];
  activeProfileId: string;
  activeProfile: Profile;
  switchProfile: (id: string) => void;
  addProfile: (input: { name: string; emoji: string; color: string }) => void;
  deleteProfile: (id: string) => void;
  updateProfileName: (id: string, name: string) => void;

  // Transactions (operate on active profile)
  transactions: Transaction[];
  addTransaction: (input: Omit<Transaction, 'id' | 'timestamp'>) => void;
  updateTransaction: (id: string, updates: Omit<Transaction, 'id' | 'timestamp'>) => void;
  deleteTransaction: (id: string) => void;

  // Computed
  totalIncome: number;
  totalExpense: number;
  balance: number;

  // Reward overlay
  rewardVisible: boolean;
  rewardType: TransactionType;
  dismissReward: () => void;

  // Misc
  resetAllData: () => void;
}

const FinanceContext = createContext<FinanceContextValue | null>(null);

export function FinanceProvider({ children }: { children: React.ReactNode }) {
  const [profiles, setProfiles] = useState<Profile[]>(INITIAL_PROFILES);
  const [activeProfileId, setActiveProfileId] = useState('personal');
  const [rewardVisible, setRewardVisible] = useState(false);
  const [rewardType, setRewardType] = useState<TransactionType>('income');

  const activeProfile = profiles.find((p) => p.id === activeProfileId) ?? profiles[0];
  const transactions = [...activeProfile.transactions].sort((a, b) => b.timestamp - a.timestamp);

  const summary = useMemo(() => {
    let totalIncome = 0;
    let totalExpense = 0;
    for (const tx of activeProfile.transactions) {
      if (tx.type === 'income') totalIncome += tx.amount;
      else totalExpense += tx.amount;
    }
    return { totalIncome, totalExpense, balance: totalIncome - totalExpense };
  }, [activeProfile.transactions]);

  const updateActiveProfile = (updater: (p: Profile) => Profile) => {
    setProfiles((prev) =>
      prev.map((p) => (p.id === activeProfileId ? updater(p) : p))
    );
  };

  const addTransaction = (input: Omit<Transaction, 'id' | 'timestamp'>) => {
    const tx: Transaction = {
      ...input,
      id: `tx-${Date.now()}-${Math.random().toString(36).slice(2)}`,
      timestamp: Date.now(),
    };
    updateActiveProfile((p) => ({
      ...p,
      transactions: [tx, ...p.transactions],
    }));
    setRewardType(input.type);
    setRewardVisible(true);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
  };

  const updateTransaction = (id: string, updates: Omit<Transaction, 'id' | 'timestamp'>) => {
    updateActiveProfile((p) => ({
      ...p,
      transactions: p.transactions.map((t) =>
        t.id === id ? { ...t, ...updates } : t
      ),
    }));
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
  };

  const deleteTransaction = (id: string) => {
    updateActiveProfile((p) => ({
      ...p,
      transactions: p.transactions.filter((t) => t.id !== id),
    }));
  };

  const switchProfile = (id: string) => setActiveProfileId(id);

  const addProfile = (input: { name: string; emoji: string; color: string }) => {
    const newProfile: Profile = {
      id: `profile-${Date.now()}`,
      ...input,
      transactions: [],
    };
    setProfiles((prev) => [...prev, newProfile]);
    setActiveProfileId(newProfile.id);
  };

  const deleteProfile = (id: string) => {
    if (profiles.length <= 1) return;
    setProfiles((prev) => prev.filter((p) => p.id !== id));
    if (activeProfileId === id) {
      setActiveProfileId(profiles.find((p) => p.id !== id)?.id ?? '');
    }
  };

  const updateProfileName = (id: string, name: string) => {
    setProfiles((prev) => prev.map((p) => (p.id === id ? { ...p, name } : p)));
  };

  const resetAllData = () => {
    setProfiles([{ id: 'personal', name: 'Personal', emoji: '👤', color: '#BBFF3D', transactions: [] }]);
    setActiveProfileId('personal');
  };

  const dismissReward = () => setRewardVisible(false);

  return (
    <FinanceContext.Provider
      value={{
        profiles,
        activeProfileId,
        activeProfile,
        switchProfile,
        addProfile,
        deleteProfile,
        updateProfileName,
        transactions,
        addTransaction,
        updateTransaction,
        deleteTransaction,
        ...summary,
        rewardVisible,
        rewardType,
        dismissReward,
        resetAllData,
      }}>
      {children}
    </FinanceContext.Provider>
  );
}

export function useFinance() {
  const ctx = useContext(FinanceContext);
  if (!ctx) throw new Error('useFinance must be used inside FinanceProvider');
  return ctx;
}

// ─── Financial tips generator ─────────────────────────────────────────────────

export interface FinancialTip {
  emoji: string;
  title: string;
  description: string;
}

export function generateMonthlyTips(transactions: Transaction[]): FinancialTip[] {
  const expenses = transactions.filter((t) => t.type === 'expense');
  const totalExpense = expenses.reduce((s, t) => s + t.amount, 0);
  const totalIncome = transactions.filter((t) => t.type === 'income').reduce((s, t) => s + t.amount, 0);
  const savingsRate = totalIncome > 0 ? (totalIncome - totalExpense) / totalIncome : 0;

  const catTotals = {} as Partial<Record<CategoryId, number>>;
  for (const tx of expenses) {
    catTotals[tx.category] = (catTotals[tx.category] ?? 0) + tx.amount;
  }

  const tips: FinancialTip[] = [];

  if (savingsRate < 0.1) {
    tips.push({ emoji: '🎯', title: 'Boost Your Savings', description: "You're saving less than 10% this month. Try the 50/30/20 rule: 50% needs, 30% wants, 20% savings." });
  } else if (savingsRate < 0.2) {
    tips.push({ emoji: '📈', title: 'Almost There', description: 'Your savings rate is good but can improve. Aim to save at least 20% of monthly income.' });
  } else {
    tips.push({ emoji: '🌟', title: 'Great Savings Rate!', description: `You're saving ${Math.round(savingsRate * 100)}% of your income. Consider investing the surplus in index funds.` });
  }

  if (totalExpense > 0) {
    if ((catTotals.food ?? 0) / totalExpense > 0.3) {
      tips.push({ emoji: '🍱', title: 'Food Costs Rising', description: 'Food & dining is over 30% of spending. Meal prepping 3×/week can save ₹2,000–4,000/month.' });
    }
    if ((catTotals.entertainment ?? 0) / totalExpense > 0.15) {
      tips.push({ emoji: '🎬', title: 'Audit Subscriptions', description: 'Entertainment is 15%+ of expenses. Review recurring subscriptions to trim unused plans.' });
    }
    if ((catTotals.transport ?? 0) / totalExpense > 0.2) {
      tips.push({ emoji: '🚌', title: 'Cut Transport Costs', description: 'Consider public transit 2–3 days/week to cut monthly commute expenses.' });
    }
    if ((catTotals.shopping ?? 0) / totalExpense > 0.25) {
      tips.push({ emoji: '🛒', title: 'Mindful Shopping', description: 'Shopping is 25%+ of expenses. Try a 24-hour rule before non-essential purchases.' });
    }
  }

  const generics: FinancialTip[] = [
    { emoji: '🏦', title: 'Emergency Fund', description: 'Build 3–6 months of expenses in an emergency fund before aggressive investing.' },
    { emoji: '💳', title: 'Pay Yourself First', description: "Set up automatic savings transfers on payday. What you don't see, you won't spend." },
    { emoji: '📊', title: 'Keep Tracking', description: 'People who track finances consistently save 20% more on average. Keep it up!' },
  ];

  for (const g of generics) {
    if (tips.length >= 3) break;
    if (!tips.find((t) => t.title === g.title)) tips.push(g);
  }

  return tips.slice(0, 3);
}
