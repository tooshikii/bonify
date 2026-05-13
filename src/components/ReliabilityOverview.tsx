import { Suspense } from "react";
import { fetchReliability } from "@/lib/api";
import type { ScoreBand } from "@/schemas/reliability";
import { ReliabilityOverviewError } from "@/components/ReliabilityOverviewError";

function ReliabilityOverviewSkeleton() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      <div className="animate-pulse bg-gray-800 border border-gray-700 rounded-xl p-6 flex flex-col gap-4">
        <div className="h-16 w-32 bg-gray-700 rounded-lg" />
        <div className="h-7 w-24 bg-gray-700 rounded-full" />
        <div className="h-4 w-48 bg-gray-700 rounded" />
      </div>
      <div className="animate-pulse bg-gray-800 border border-gray-700 rounded-xl p-6">
        <div className="grid grid-cols-2 gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="flex flex-col gap-2">
              <div className="h-3 w-24 bg-gray-700 rounded" />
              <div className="h-7 w-16 bg-gray-700 rounded" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

const bandStyles: Record<ScoreBand, string> = {
  LOW: "bg-red-950 text-red-400 border border-red-800",
  MEDIUM: "bg-amber-950 text-amber-400 border border-amber-800",
  HIGH: "bg-green-950 text-green-400 border border-green-800",
};

function formatWindowDate(dateStr: string): string {
  const date = new Date(dateStr);
  return date.toLocaleDateString("en-US", { month: "short", year: "numeric" });
}

function deriveWindowStart(fromStr: string): string {
  const date = new Date(fromStr);
  date.setMonth(date.getMonth() - 6);
  return date.toISOString().split("T")[0];
}

async function ReliabilityOverviewInner({ userId, from }: { userId: string; from: string }) {
  let data;
  try {
    data = await fetchReliability(userId, from);
  } catch (e) {
    const message = e instanceof Error ? e.message : "Failed to load reliability data";
    return <ReliabilityOverviewError message={message} />;
  }

  const windowStart = deriveWindowStart(from);
  const windowLabel = `${formatWindowDate(windowStart)} – ${formatWindowDate(from)}`;
  const { reliability_index, score_band, metrics } = data;

  const metricTiles = [
    { label: "Income Regularity", value: `${Math.round(metrics.income_regularity * 100)}%` },
    { label: "Good Months", value: `${metrics.good_months} / 6` },
    { label: "Negative Balance", value: `${metrics.negative_balance_days} days` },
    { label: "Late Fees", value: `${metrics.late_fee_events} events` },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      <div className="bg-gray-800 border border-gray-700 rounded-xl p-6 flex flex-col gap-3">
        <span className="text-5xl font-bold text-gray-100">{reliability_index}</span>
        <span className={`self-start px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-widest ${bandStyles[score_band]}`}>
          {score_band}
        </span>
        <span className="text-sm text-gray-400">{windowLabel}</span>
      </div>

      <div className="bg-gray-800 border border-gray-700 rounded-xl p-6">
        <div className="grid grid-cols-2 gap-6">
          {metricTiles.map(({ label, value }) => (
            <div key={label} className="flex flex-col gap-1">
              <span className="text-xs text-gray-400 uppercase tracking-widest">{label}</span>
              <span className="text-xl font-semibold text-gray-100">{value}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function ReliabilityOverview({ userId, from }: { userId: string; from: string }) {
  return (
    <Suspense fallback={<ReliabilityOverviewSkeleton />}>
      <ReliabilityOverviewInner userId={userId} from={from} />
    </Suspense>
  );
}
