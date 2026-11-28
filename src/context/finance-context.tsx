import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Haptics from 'expo-haptics';
import React, { createContext, useContext, useEffect, useMemo, useRef, useState } from 'react';

import { useAuth } from '@/context/auth-context';
import { isSupabaseConfigured, supabase } from '@/lib/supabase';

function generateUUID(): string {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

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

function makeDefaultProfile(): Profile {
  return {
    id: generateUUID(),
    name: 'Personal',
    emoji: '👤',
    color: '#BBFF3D',
    transactions: [],
  };
}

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

  // Sync & Misc
  syncing: boolean;
  resetAllData: () => void;
}

const FinanceContext = createContext<FinanceContextValue | null>(null);

export function FinanceProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const cacheKey = `walletbook_cache_v1_${user?.id ?? 'guest'}`;

  const [profiles, setProfiles] = useState<Profile[]>(() => [makeDefaultProfile()]);
  const [activeProfileId, setActiveProfileId] = useState<string>('');
  const [rewardVisible, setRewardVisible] = useState(false);
  const [rewardType, setRewardType] = useState<TransactionType>('income');
  const [syncing, setSyncing] = useState(false);
  const hydratedRef = useRef(false);

  const persistCache = (nextProfiles: Profile[], nextActiveId: string) => {
    AsyncStorage.setItem(
      cacheKey,
      JSON.stringify({ profiles: nextProfiles, activeProfileId: nextActiveId })
    ).catch(() => {});
  };

  // 1. Hydrate immediately from local AsyncStorage cache, then sync from Supabase
  useEffect(() => {
    let cancelled = false;
    hydratedRef.current = false;

    async function load() {
      let cachedProfiles: Profile[] | null = null;
      let cachedActiveId = '';

      try {
        const raw = await AsyncStorage.getItem(cacheKey);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (Array.isArray(parsed?.profiles) && parsed.profiles.length > 0) {
            cachedProfiles = parsed.profiles;
            cachedActiveId = parsed.activeProfileId || parsed.profiles[0].id;
          }
        }
      } catch {}

      if (cancelled) return;

      if (cachedProfiles) {
        setProfiles(cachedProfiles);
        setActiveProfileId(cachedActiveId);
      } else {
        const fallback = [makeDefaultProfile()];
        setProfiles(fallback);
        setActiveProfileId(fallback[0].id);
      }
      hydratedRef.current = true;

      // Background sync from Supabase if signed in & configured
      if (!user || !isSupabaseConfigured) return;

      setSyncing(true);
      try {
        const [profRes, txRes] = await Promise.all([
          supabase
            .from('profiles')
            .select('id, name, emoji, color, created_at')
            .eq('user_id', user.id)
            .order('created_at', { ascending: true }),
          supabase
            .from('transactions')
            .select('id, profile_id, title, amount, type, category, timestamp')
            .eq('user_id', user.id)
            .order('timestamp', { ascending: false }),
        ]);

        if (cancelled || profRes.error || txRes.error) return;

        let remoteProfiles = profRes.data ?? [];
        const remoteTxs = txRes.data ?? [];

        // First-time user on Supabase: seed their default Personal profile
        if (remoteProfiles.length === 0) {
          const def = makeDefaultProfile();
          await supabase.from('profiles').insert({
            id: def.id,
            user_id: user.id,
            name: def.name,
            emoji: def.emoji,
            color: def.color,
          });
          remoteProfiles = [{ id: def.id, name: def.name, emoji: def.emoji, color: def.color, created_at: new Date().toISOString() }];
        }

        const txByProfile = new Map<string, Transaction[]>();
        for (const row of remoteTxs) {
          const tx: Transaction = {
            id: row.id,
            title: row.title,
            amount: Number(row.amount),
            type: row.type as TransactionType,
            category: row.category as CategoryId,
            timestamp: Number(row.timestamp),
          };
          const arr = txByProfile.get(row.profile_id) ?? [];
          arr.push(tx);
          txByProfile.set(row.profile_id, arr);
        }

        const merged: Profile[] = remoteProfiles.map((p) => ({
          id: p.id,
          name: p.name,
          emoji: p.emoji,
          color: p.color,
          transactions: txByProfile.get(p.id) ?? [],
        }));

        if (cancelled) return;
        const nextActive =
          merged.find((p) => p.id === cachedActiveId)?.id ?? merged[0].id;
        setProfiles(merged);
        setActiveProfileId(nextActive);
        persistCache(merged, nextActive);
      } catch {
        // Keep local cache if offline
      } finally {
        if (!cancelled) setSyncing(false);
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, [user?.id, cacheKey]);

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

  const updateProfilesAndCache = (
    updater: (prev: Profile[]) => Profile[],
    nextActiveOverride?: string
  ) => {
    setProfiles((prev) => {
      const next = updater(prev);
      const activeId = nextActiveOverride ?? activeProfile.id;
      persistCache(next, activeId);
      return next;
    });
  };

  const updateActiveProfile = (updater: (p: Profile) => Profile) => {
    const targetId = activeProfile.id;
    updateProfilesAndCache((prev) =>
      prev.map((p) => (p.id === targetId ? updater(p) : p))
    );
  };

  const addTransaction = (input: Omit<Transaction, 'id' | 'timestamp'>) => {
    const tx: Transaction = {
      ...input,
      id: generateUUID(),
      timestamp: Date.now(),
    };
    const profileId = activeProfile.id;
    updateActiveProfile((p) => ({
      ...p,
      transactions: [tx, ...p.transactions],
    }));
    setRewardType(input.type);
    setRewardVisible(true);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});

    if (user && isSupabaseConfigured) {
      supabase
        .from('transactions')
        .insert({
          id: tx.id,
          user_id: user.id,
          profile_id: profileId,
          title: tx.title,
          amount: tx.amount,
          type: tx.type,
          category: tx.category,
          timestamp: tx.timestamp,
        })
        .then(() => {});
    }
  };

  const updateTransaction = (id: string, updates: Omit<Transaction, 'id' | 'timestamp'>) => {
    updateActiveProfile((p) => ({
      ...p,
      transactions: p.transactions.map((t) =>
        t.id === id ? { ...t, ...updates } : t
      ),
    }));
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});

    if (user && isSupabaseConfigured) {
      supabase
        .from('transactions')
        .update({
          title: updates.title,
          amount: updates.amount,
          type: updates.type,
          category: updates.category,
        })
        .eq('id', id)
        .eq('user_id', user.id)
        .then(() => {});
    }
  };

  const deleteTransaction = (id: string) => {
    updateActiveProfile((p) => ({
      ...p,
      transactions: p.transactions.filter((t) => t.id !== id),
    }));

    if (user && isSupabaseConfigured) {
      supabase
        .from('transactions')
        .delete()
        .eq('id', id)
        .eq('user_id', user.id)
        .then(() => {});
    }
  };

  const switchProfile = (id: string) => {
    setActiveProfileId(id);
    persistCache(profiles, id);
  };

  const addProfile = (input: { name: string; emoji: string; color: string }) => {
    const newProfile: Profile = {
      id: generateUUID(),
      ...input,
      transactions: [],
    };
    updateProfilesAndCache((prev) => [...prev, newProfile], newProfile.id);
    setActiveProfileId(newProfile.id);

    if (user && isSupabaseConfigured) {
      supabase
        .from('profiles')
        .insert({
          id: newProfile.id,
          user_id: user.id,
          name: newProfile.name,
          emoji: newProfile.emoji,
          color: newProfile.color,
        })
        .then(() => {});
    }
  };

  const deleteProfile = (id: string) => {
    if (profiles.length <= 1) return;
    const nextActive =
      activeProfileId === id
        ? profiles.find((p) => p.id !== id)?.id ?? ''
        : activeProfileId;
    updateProfilesAndCache((prev) => prev.filter((p) => p.id !== id), nextActive);
    if (activeProfileId === id) {
      setActiveProfileId(nextActive);
    }

    if (user && isSupabaseConfigured) {
      supabase
        .from('profiles')
        .delete()
        .eq('id', id)
        .eq('user_id', user.id)
        .then(() => {});
    }
  };

  const updateProfileName = (id: string, name: string) => {
    updateProfilesAndCache((prev) =>
      prev.map((p) => (p.id === id ? { ...p, name } : p))
    );

    if (user && isSupabaseConfigured) {
      supabase
        .from('profiles')
        .update({ name })
        .eq('id', id)
        .eq('user_id', user.id)
        .then(() => {});
    }
  };

  const resetAllData = () => {
    const fresh = makeDefaultProfile();
    setProfiles([fresh]);
    setActiveProfileId(fresh.id);
    persistCache([fresh], fresh.id);

    if (user && isSupabaseConfigured) {
      supabase
        .from('profiles')
        .delete()
        .eq('user_id', user.id)
        .then(() =>
          supabase.from('profiles').insert({
            id: fresh.id,
            user_id: user.id,
            name: fresh.name,
            emoji: fresh.emoji,
            color: fresh.color,
          })
        );
    }
  };

  const dismissReward = () => setRewardVisible(false);

  return (
    <FinanceContext.Provider
      value={{
        profiles,
        activeProfileId: activeProfile.id,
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
        syncing,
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
