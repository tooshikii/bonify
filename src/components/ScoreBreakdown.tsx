import { Suspense } from "react";
import { fetchReliability } from "@/lib/api";
import { computeScoreComponents } from "@/lib/score";
import { ScoreBreakdownChart } from "@/components/ScoreBreakdownChart";
import { ScoreBreakdownError } from "@/components/ScoreBreakdownError";

function ScoreBreakdownSkeleton() {
  return (
    <div className="animate-pulse bg-gray-800 border border-gray-700 rounded-xl p-6 space-y-4">
      <div className="h-4 rounded-full bg-gray-700" />
      {Array.from({ length: 4 }).map((_, i) => (
        <div key={i} className="flex items-center gap-3">
          <div className="h-3 w-32 bg-gray-700 rounded" />
          <div className="h-5 flex-1 bg-gray-700 rounded" />
        </div>
      ))}
    </div>
  );
}

async function ScoreBreakdownInner({ userId, from }: { userId: string; from: string }) {
  let data;
  try {
    data = await fetchReliability(userId, from);
  } catch (e) {
    const message = e instanceof Error ? e.message : "Failed to load score breakdown";
    return <ScoreBreakdownError message={message} />;
  }

  const components = computeScoreComponents(data);

  return (
    <div className="bg-gray-800 border border-gray-700 rounded-xl p-6 space-y-4">
      <h2 className="text-sm font-semibold text-gray-400 uppercase tracking-widest">Score Breakdown</h2>
      <ScoreBreakdownChart components={components} total={data.reliability_index} />
    </div>
  );
}

export default function ScoreBreakdown({ userId, from }: { userId: string; from: string }) {
  return (
    <Suspense fallback={<ScoreBreakdownSkeleton />}>
      <ScoreBreakdownInner userId={userId} from={from} />
    </Suspense>
  );
}
