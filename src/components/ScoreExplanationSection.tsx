import { Suspense } from "react";
import { fetchReliability } from "@/lib/api";
import { ScoreExplanation } from "@/components/ScoreExplanation";
import { ScoreExplanationError } from "@/components/ScoreExplanationError";

function ScoreExplanationSkeleton() {
  return (
    <div className="bg-gray-800 border border-gray-700 rounded-xl p-6 space-y-3">
      <div className="h-4 w-3/4 bg-gray-700 animate-pulse rounded" />
      <div className="h-3 w-full bg-gray-700 animate-pulse rounded" />
      <div className="h-3 w-5/6 bg-gray-700 animate-pulse rounded" />
      <div className="h-3 w-2/3 bg-gray-700 animate-pulse rounded" />
    </div>
  );
}

async function ScoreExplanationInner({ userId, from }: { userId: string; from: string }) {
  let data;
  try {
    data = await fetchReliability(userId, from);
  } catch (e) {
    const message = e instanceof Error ? e.message : "Failed to load score explanation";
    return <ScoreExplanationError message={message} />;
  }

  return (
    <div className="bg-gray-800 border border-gray-700 rounded-xl p-6 space-y-4">
      <h2 className="text-sm font-semibold text-gray-400 uppercase tracking-widest">Score Explanation</h2>
      <ScoreExplanation drivers={data.drivers} band={data.score_band} />
    </div>
  );
}

export default function ScoreExplanationSection({ userId, from }: { userId: string; from: string }) {
  return (
    <Suspense fallback={<ScoreExplanationSkeleton />}>
      <ScoreExplanationInner userId={userId} from={from} />
    </Suspense>
  );
}
