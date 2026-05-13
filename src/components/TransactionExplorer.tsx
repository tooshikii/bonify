"use client";

import { useState, useEffect, useMemo } from "react";
import { useRouter } from "next/navigation";
import { fetchAllTransactions } from "@/lib/api";
import type { Transaction } from "@/schemas/transaction";

const PAGE_SIZE = 50;
const FROM = "2025-09-01";
const TODAY = new Date().toISOString().split("T")[0];

function formatDate(dateStr: string): string {
  const d = new Date(dateStr + "T00:00:00");
  return d.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
}

function formatAmount(amount: number): string {
  return amount.toLocaleString("de-DE", {
    style: "currency",
    currency: "EUR",
    minimumFractionDigits: 2,
  });
}

export function TransactionExplorer({ userId }: { userId: string }) {
  const router = useRouter();

  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [signFilter, setSignFilter] = useState<"all" | "credit" | "debit">("all");
  const [categoryFilter, setCategoryFilter] = useState<string>("all");
  const [merchantSearch, setMerchantSearch] = useState("");
  const [page, setPage] = useState(1);
  const [sort, setSort] = useState<{ col: "date" | "amount" | "merchant"; dir: "asc" | "desc" }>({
    col: "date",
    dir: "desc",
  });

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);
    fetchAllTransactions(userId, FROM, TODAY)
      .then((txs) => {
        if (!cancelled) {
          setTransactions(txs);
          setLoading(false);
        }
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : "Failed to load transactions.");
          setLoading(false);
        }
      });
    return () => { cancelled = true; };
  }, [userId]);

  useEffect(() => {
    setPage(1);
  }, [signFilter, categoryFilter, merchantSearch, sort]);

  function toggleSort(col: "date" | "amount" | "merchant") {
    setSort((prev) =>
      prev.col === col ? { col, dir: prev.dir === "asc" ? "desc" : "asc" } : { col, dir: "asc" }
    );
  }

  function sortIndicator(col: "date" | "amount" | "merchant") {
    if (sort.col !== col) return <span className="ml-1 opacity-30">↕</span>;
    return <span className="ml-1">{sort.dir === "asc" ? "↑" : "↓"}</span>;
  }

  const categories = useMemo(() => {
    const codes = transactions
      .map((t) => t.merchant_category_code)
      .filter((c): c is string => c != null && c !== "");
    return [...new Set(codes)].sort();
  }, [transactions]);

  const filtered = useMemo(() => {
    return transactions.filter((t) => {
      if (signFilter === "credit" && t.type !== "credit") return false;
      if (signFilter === "debit" && t.type !== "debit") return false;
      if (categoryFilter !== "all" && t.merchant_category_code !== categoryFilter) return false;
      if (merchantSearch.trim() !== "") {
        const q = merchantSearch.toLowerCase();
        const name = (t.merchant_name ?? "").toLowerCase();
        const desc = t.description.toLowerCase();
        if (!name.includes(q) && !desc.includes(q)) return false;
      }
      return true;
    });
  }, [transactions, signFilter, categoryFilter, merchantSearch]);

  const sorted = useMemo(() => {
    return [...filtered].sort((a, b) => {
      let cmp = 0;
      if (sort.col === "date") cmp = a.date.localeCompare(b.date);
      else if (sort.col === "amount") cmp = a.amount - b.amount;
      else if (sort.col === "merchant")
        cmp = (a.merchant_name ?? a.description).localeCompare(b.merchant_name ?? b.description);
      return sort.dir === "asc" ? cmp : -cmp;
    });
  }, [filtered, sort]);

  const totalPages = Math.max(1, Math.ceil(sorted.length / PAGE_SIZE));
  const paginated = useMemo(
    () => sorted.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE),
    [sorted, page]
  );

  if (loading) {
    return (
      <div className="bg-gray-800 border border-gray-700 rounded-xl overflow-hidden">
        <div className="animate-pulse space-y-3 p-6">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="flex gap-4">
              <div className="h-4 w-24 bg-gray-700 rounded" />
              <div className="h-4 flex-1 bg-gray-700 rounded" />
              <div className="h-4 w-20 bg-gray-700 rounded" />
              <div className="h-4 w-16 bg-gray-700 rounded" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-gray-800 border border-gray-700 rounded-xl p-6 flex flex-col items-center gap-3">
        <p className="text-red-400 text-sm">{error}</p>
        <button
          onClick={() => router.refresh()}
          className="text-sm px-4 py-2 bg-gray-700 hover:bg-gray-600 text-gray-100 rounded-lg transition-colors"
        >
          Reload
        </button>
      </div>
    );
  }

  const signButtons: { label: string; value: "all" | "credit" | "debit" }[] = [
    { label: "All", value: "all" },
    { label: "Credit", value: "credit" },
    { label: "Debit", value: "debit" },
  ];

  const showStart = sorted.length === 0 ? 0 : (page - 1) * PAGE_SIZE + 1;
  const showEnd = Math.min(page * PAGE_SIZE, sorted.length);

  return (
    <div>
      <div className="flex flex-wrap gap-3 mb-4">
        <div className="flex rounded-lg overflow-hidden border border-gray-700">
          {signButtons.map((btn) => (
            <button
              key={btn.value}
              onClick={() => setSignFilter(btn.value)}
              className={
                signFilter === btn.value
                  ? "px-3 py-2 text-sm bg-indigo-600 text-white"
                  : "px-3 py-2 text-sm bg-gray-800 text-gray-300 hover:bg-gray-700 transition-colors"
              }
            >
              {btn.label}
            </button>
          ))}
        </div>

        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="bg-gray-800 border border-gray-700 text-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-indigo-500"
        >
          <option value="all">All categories</option>
          {categories.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>

        <input
          type="text"
          placeholder="Search merchant..."
          value={merchantSearch}
          onChange={(e) => setMerchantSearch(e.target.value)}
          className="bg-gray-800 border border-gray-700 text-gray-300 rounded-lg px-3 py-2 text-sm placeholder-gray-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
        />
      </div>

      <div className="bg-gray-800 border border-gray-700 rounded-xl overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-xs text-gray-400 uppercase tracking-widest border-b border-gray-700">
              <th onClick={() => toggleSort("date")} className="text-left px-4 py-3 font-medium cursor-pointer select-none hover:text-gray-200">Date{sortIndicator("date")}</th>
              <th className="text-left px-4 py-3 font-medium">Description</th>
              <th onClick={() => toggleSort("merchant")} className="text-left px-4 py-3 font-medium cursor-pointer select-none hover:text-gray-200">Merchant{sortIndicator("merchant")}</th>
              <th onClick={() => toggleSort("amount")} className="text-right px-4 py-3 font-medium cursor-pointer select-none hover:text-gray-200">Amount{sortIndicator("amount")}</th>
              <th className="text-center px-4 py-3 font-medium">Type</th>
              <th className="text-left px-4 py-3 font-medium">Category</th>
            </tr>
          </thead>
          <tbody>
            {paginated.length === 0 ? (
              <tr>
                <td colSpan={6} className="text-center py-12 text-gray-500">
                  {transactions.length === 0
                    ? "No transactions found for this user."
                    : "No transactions match your filters."}
                </td>
              </tr>
            ) : (
              paginated.map((t) => (
                <tr key={t.id} className="border-b border-gray-800 hover:bg-gray-800/50 transition-colors">
                  <td className="px-4 py-3 text-gray-400 font-mono text-xs whitespace-nowrap">
                    {formatDate(t.date)}
                  </td>
                  <td className="px-4 py-3 text-gray-100">
                    <span className="block max-w-[200px] truncate">{t.description}</span>
                  </td>
                  <td className="px-4 py-3 text-gray-300">
                    <span className="block max-w-[160px] truncate">{t.merchant_name ?? "—"}</span>
                  </td>
                  <td className={`px-4 py-3 font-mono font-semibold text-right whitespace-nowrap ${t.amount >= 0 ? "text-green-400" : "text-red-400"}`}>
                    {formatAmount(t.amount)}
                  </td>
                  <td className="px-4 py-3 text-center">
                    <span
                      className={`text-xs px-2 py-0.5 rounded-full font-medium ${t.type === "credit"
                        ? "bg-green-950 text-green-400"
                        : "bg-red-950 text-red-400"
                        }`}
                    >
                      {t.type.charAt(0).toUpperCase() + t.type.slice(1)}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-gray-500 text-xs font-mono">
                    {t.merchant_category_code ?? "—"}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>

        <div className="flex items-center justify-between px-4 py-3 text-sm text-gray-400 border-t border-gray-700">
          <span>
            Showing {showStart}–{showEnd} of {sorted.length} transactions
          </span>
          <div className="flex gap-2">
            <button
              onClick={() => setPage((p) => p - 1)}
              disabled={page === 1}
              className="px-3 py-1 rounded-lg bg-gray-700 hover:bg-gray-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              ← Prev
            </button>
            <span className="px-3 py-1 text-gray-300">
              Page {page} of {totalPages}
            </span>
            <button
              onClick={() => setPage((p) => p + 1)}
              disabled={page === totalPages}
              className="px-3 py-1 rounded-lg bg-gray-700 hover:bg-gray-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              Next →
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
