import type { Transaction } from "@/schemas/transaction";
import type { MonthlyFlow } from "@/schemas/cashflow";

/** Aggregates transactions into monthly income/expenses/net totals, sorted by month. */
export function buildCashflow(transactions: Transaction[]): MonthlyFlow[] {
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
