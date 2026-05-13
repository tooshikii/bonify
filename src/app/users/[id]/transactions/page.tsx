import Link from "next/link";
import { TransactionExplorer } from "@/components/TransactionExplorer";
import { today, deriveWindowStart } from "@/lib/date";

export default async function TransactionsPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ from?: string; to?: string }>;
}) {
  const [{ id }, resolved] = await Promise.all([params, searchParams]);
  const to = resolved.to ?? today();
  const from = resolved.from ?? deriveWindowStart(to);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold">Transaction Explorer</h1>
        <Link
          href={`/users/${id}`}
          className="text-sm text-indigo-400 hover:text-indigo-300 transition-colors"
        >
          ← Score Dashboard
        </Link>
      </div>

      <TransactionExplorer userId={id} from={from} to={to} />
    </div>
  );
}
