/**
 * Global State Store — Zustand
 * Manages expenses, budget config, and UI state
 * Persists to MMKV (fast local storage)
 */
import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { MMKV } from 'react-native-mmkv';
import {
  SALARY_CONFIG,
  FIXED_EXPENSES,
  VARIABLE_BUDGETS,
  Category,
} from '@constants/budget';

// MMKV storage adapter for Zustand
const storage = new MMKV({ id: 'finlife-store' });
const mmkvStorage = {
  getItem: (key: string) => storage.getString(key) ?? null,
  setItem: (key: string, value: string) => storage.set(key, value),
  removeItem: (key: string) => storage.delete(key),
};

export interface Expense {
  id: string;
  amount: number;
  category: Category;
  note: string;
  date: string; // ISO string
  source: 'manual' | 'voice' | 'sms' | 'ocr';
  merchant?: string;
}

export interface BudgetConfig {
  salary: number;
  chit: number;
  gym: number;
  rentMax: number;
  foodBudget: number;
  othersBudget: number;
}

interface FinLifeStore {
  // Data
  expenses: Expense[];
  budgetConfig: BudgetConfig;

  // Actions
  addExpense: (expense: Omit<Expense, 'id'>) => void;
  deleteExpense: (id: string) => void;
  updateExpense: (id: string, updates: Partial<Expense>) => void;
  updateBudgetConfig: (updates: Partial<BudgetConfig>) => void;

  // Computed getters
  getMonthExpenses: (year: number, month: number) => Expense[];
  getCategorySpend: (category: Category, year: number, month: number) => number;
  getTotalSpend: (year: number, month: number) => number;
  getBalance: (year: number, month: number) => number;
  getPieChartData: (year: number, month: number) => { category: string; amount: number; color: string }[];
}

import { CategoryConfig } from '@constants/theme';
import { format } from 'date-fns';

const DEFAULT_BUDGET: BudgetConfig = {
  salary: SALARY_CONFIG.inHandMonthly,
  chit: FIXED_EXPENSES.find((e) => e.id === 'chit')?.amount ?? 12000,
  gym: FIXED_EXPENSES.find((e) => e.id === 'gym')?.amount ?? 700,
  rentMax: VARIABLE_BUDGETS.rent.maxBudget,
  foodBudget: VARIABLE_BUDGETS.food.maxBudget,
  othersBudget: VARIABLE_BUDGETS.others.maxBudget,
};

export const useStore = create<FinLifeStore>()(
  persist(
    (set, get) => ({
      expenses: [],
      budgetConfig: DEFAULT_BUDGET,

      addExpense: (expense) => {
        const newExpense: Expense = {
          ...expense,
          id: `exp_${Date.now()}_${Math.random().toString(36).slice(2)}`,
        };
        set((state) => ({
          expenses: [newExpense, ...state.expenses],
        }));
      },

      deleteExpense: (id) => {
        set((state) => ({
          expenses: state.expenses.filter((e) => e.id !== id),
        }));
      },

      updateExpense: (id, updates) => {
        set((state) => ({
          expenses: state.expenses.map((e) =>
            e.id === id ? { ...e, ...updates } : e
          ),
        }));
      },

      updateBudgetConfig: (updates) => {
        set((state) => ({
          budgetConfig: { ...state.budgetConfig, ...updates },
        }));
      },

      getMonthExpenses: (year, month) => {
        const { expenses } = get();
        return expenses.filter((e) => {
          const d = new Date(e.date);
          return d.getFullYear() === year && d.getMonth() + 1 === month;
        });
      },

      getCategorySpend: (category, year, month) => {
        const monthExpenses = get().getMonthExpenses(year, month);
        return monthExpenses
          .filter((e) => e.category === category)
          .reduce((sum, e) => sum + e.amount, 0);
      },

      getTotalSpend: (year, month) => {
        const { budgetConfig } = get();
        const monthExpenses = get().getMonthExpenses(year, month);
        const variableSpend = monthExpenses.reduce(
          (sum, e) => sum + e.amount,
          0
        );
        // Include fixed expenses in total spend
        return variableSpend + budgetConfig.chit + budgetConfig.gym;
      },

      getBalance: (year, month) => {
        const { budgetConfig } = get();
        const totalSpend = get().getTotalSpend(year, month);
        return budgetConfig.salary - totalSpend;
      },

      getPieChartData: (year, month) => {
        const { budgetConfig } = get();
        const categories = ['chit', 'gym', 'rent', 'food', 'shopping', 'others'] as const;

        return categories
          .map((cat) => {
            let amount: number;
            if (cat === 'chit') amount = budgetConfig.chit;
            else if (cat === 'gym') amount = budgetConfig.gym;
            else
              amount = get().getCategorySpend(cat as Category, year, month);

            return {
              category: cat,
              amount,
              color: CategoryConfig[cat]?.color ?? '#888',
            };
          })
          .filter((d) => d.amount > 0);
      },
    }),
    {
      name: 'finlife-data',
      storage: createJSONStorage(() => mmkvStorage),
    }
  )
);
