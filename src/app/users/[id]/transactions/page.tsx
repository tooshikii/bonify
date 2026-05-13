import Link from "next/link";
import { TransactionExplorer } from "@/components/TransactionExplorer";

export default async function TransactionsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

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

      <TransactionExplorer userId={id} />
    </div>
  );
}
