import { Suspense } from "react";
import { fetchAllTransactions } from "@/lib/api";
import { buildCashflow } from "@/lib/cashflow";
import { deriveWindowStart } from "@/lib/date";
import { CashflowChart } from "@/components/CashflowChart";
import { CashflowError } from "@/components/CashflowError";

function CashflowSkeleton() {
  return (
    <div className="bg-gray-800 border border-gray-700 rounded-xl p-6">
      <div className="h-[220px] bg-gray-700 animate-pulse rounded-lg" />
    </div>
  );
}

async function CashflowInner({ userId, from }: { userId: string; from: string }) {
  const windowStart = deriveWindowStart(from);
  let transactions;
  try {
    transactions = await fetchAllTransactions(userId, windowStart, from);
  } catch (e) {
    const message = e instanceof Error ? e.message : "Failed to load cashflow data";
    return <CashflowError message={message} />;
  }

  const cashflow = buildCashflow(transactions);

  return (
    <div className="bg-gray-800 border border-gray-700 rounded-xl p-6 space-y-4">
      <h2 className="text-sm font-semibold text-gray-400 uppercase tracking-widest">Cashflow</h2>
      {cashflow.length === 0 ? (
        <p className="text-gray-500 text-sm py-8 text-center">No transaction data available for this scoring window.</p>
      ) : (
        <CashflowChart data={cashflow} />
      )}
    </div>
  );
}

export default function CashflowSection({ userId, from }: { userId: string; from: string }) {
  return (
    <Suspense fallback={<CashflowSkeleton />}>
      <CashflowInner userId={userId} from={from} />
    </Suspense>
  );
}
