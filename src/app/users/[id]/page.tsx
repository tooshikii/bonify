import Link from "next/link";
import ReliabilityOverview from "@/components/ReliabilityOverview";
import ScoreBreakdown from "@/components/ScoreBreakdown";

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
          href={`/users/${id}/transactions`}
          className="text-sm text-indigo-400 hover:text-indigo-300 transition-colors"
        >
          Transaction Explorer →
        </Link>
      </div>

      <ReliabilityOverview userId={id} from={from} />
      <ScoreBreakdown userId={id} from={from} />
      <StubSection label="D — Cashflow Timeline" />
      <StubSection label="E — Score Explanation" />
    </div>
  );
}

function StubSection({ label }: { label: string }) {
  return (
    <div className="bg-gray-800 border border-gray-700 border-dashed rounded-xl p-8 flex items-center justify-center">
      <span className="text-gray-500 text-sm">{label}</span>
    </div>
  );
}
