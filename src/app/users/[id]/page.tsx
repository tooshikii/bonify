import Link from "next/link";

export default async function UserDashboard({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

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

      <StubSection label="A — Reliability Overview" />
      <StubSection label="B — Score Breakdown" />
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
