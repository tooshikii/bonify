"use client";

import { create } from "zustand";
import { fetchAllTransactions, fetchTransactionsPaginated } from "@/lib/api";
import type { Transaction, OffsetPaginatedResponse } from "@/schemas/transaction";
import type { MonthlyFlow } from "@/schemas/cashflow";

function buildCashflow(transactions: Transaction[]): MonthlyFlow[] {
  const map = new Map<string, { income: number; expenses: number }>();

  for (const tx of transactions) {
    const month = tx.date.slice(0, 7);
    const entry = map.get(month) ?? { income: 0, expenses: 0 };
    if (tx.amount > 0) entry.income += tx.amount;
    else entry.expenses += Math.abs(tx.amount);
    map.set(month, entry);
  }

  return Array.from(map.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([month, { income, expenses }]) => ({
      month,
      income,
      expenses,
      net: income - expenses,
    }));
}

interface TransactionStore {
  // scoring window (cashflow source)
  scoringWindowTxs: Transaction[];
  cashflow: MonthlyFlow[];
  windowLoading: boolean;
  windowError: string | null;
  fetchScoringWindow: (userId: string, from: string, to: string) => Promise<void>;

  // paginated explorer
  page: OffsetPaginatedResponse | null;
  pageLoading: boolean;
  pageError: string | null;
  fetchPage: (userId: string, from: string, to: string, page: number, limit?: number) => Promise<void>;

  // SSE
  applyEvent: (event: { type: string; transaction?: Transaction; transaction_id?: string }) => void;
}

export const useTransactionStore = create<TransactionStore>((set, get) => ({
  scoringWindowTxs: [],
  cashflow: [],
  windowLoading: false,
  windowError: null,

  fetchScoringWindow: async (userId, from, to) => {
    set({ windowLoading: true, windowError: null });
    try {
      const txs = await fetchAllTransactions(userId, from, to);
      set({ scoringWindowTxs: txs, cashflow: buildCashflow(txs), windowLoading: false });
    } catch (e) {
      set({ windowError: (e as Error).message, windowLoading: false });
    }
  },

  page: null,
  pageLoading: false,
  pageError: null,

  fetchPage: async (userId, from, to, page, limit = 50) => {
    set({ pageLoading: true, pageError: null });
    try {
      const data = await fetchTransactionsPaginated(userId, from, to, page, limit);
      set({ page: data, pageLoading: false });
    } catch (e) {
      set({ pageError: (e as Error).message, pageLoading: false });
    }
  },

  applyEvent: ({ type, transaction, transaction_id }) => {
    const current = get().scoringWindowTxs;
    let next: Transaction[];

    if (type === "TRANSACTION_ADDED" && transaction) {
      next = [...current, transaction];
    } else if (type === "TRANSACTION_UPDATED" && transaction) {
      next = current.map((tx) => (tx.id === transaction.id ? transaction : tx));
    } else if (type === "TRANSACTION_DELETED" && transaction_id) {
      next = current.filter((tx) => tx.id !== transaction_id);
    } else {
      return;
    }

    set({ scoringWindowTxs: next, cashflow: buildCashflow(next) });
  },
}));
