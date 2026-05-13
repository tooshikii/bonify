import Link from "next/link";
import ReliabilityOverview from "@/components/ReliabilityOverview";
import ScoreBreakdown from "@/components/ScoreBreakdown";
import CashflowSection from "@/components/CashflowSection";
import ScoreExplanationSection from "@/components/ScoreExplanationSection";
import { deriveWindowStart } from "@/lib/date";

export default async function UserDashboard({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ from?: string }>;
}) {
  const [{ id }, resolvedSearch] = await Promise.all([params, searchParams]);
  const from = resolvedSearch.from ?? new Date().toISOString().split("T")[0];

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold">Score Dashboard</h1>
        <Link
          href={`/users/${id}/transactions?from=${deriveWindowStart(from)}&to=${from}`}
          className="text-sm text-indigo-400 hover:text-indigo-300 transition-colors"
        >
          Transaction Explorer →
        </Link>
      </div>

      <ReliabilityOverview userId={id} from={from} />
      <ScoreBreakdown userId={id} from={from} />
      <CashflowSection userId={id} from={from} />
      <ScoreExplanationSection userId={id} from={from} />
    </div>
  );
}
