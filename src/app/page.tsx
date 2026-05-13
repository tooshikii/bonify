import { Suspense } from "react";
import Link from "next/link";
import { fetchDiscovery } from "@/lib/api";
import { today } from "@/lib/date";

function UserGridSkeleton() {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 w-full max-w-xl">
      {Array.from({ length: 10 }).map((_, i) => (
        <div
          key={i}
          className="animate-pulse bg-gray-800 border border-gray-700 rounded-lg px-4 py-3 h-10"
        />
      ))}
    </div>
  );
}

async function UserList() {
  const { available_users: users } = await fetchDiscovery();
  const from = today();

  if (users.length === 0) {
    return <p className="text-gray-500 text-sm">No users available.</p>;
  }

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 w-full max-w-xl">
      {users.map((id) => (
        <Link
          key={id}
          href={`/users/${id}?from=${from}`}
          className="bg-gray-800 hover:bg-gray-700 border border-gray-700 rounded-lg px-4 py-3 text-sm font-mono text-center transition-colors"
        >
          {id}
        </Link>
      ))}
    </div>
  );
}

export default function HomePage() {
  return (
    <main className="min-h-screen bg-gray-950 text-gray-100 flex flex-col items-center justify-center gap-8 p-8">
      <div className="text-center">
        <h1 className="text-3xl font-bold tracking-tight">Reliability Index Explorer</h1>
        <p className="mt-2 text-gray-400">Select a user to inspect their reliability score</p>
      </div>
      <Suspense fallback={<UserGridSkeleton />}>
        <UserList />
      </Suspense>
    </main>
  );
}
