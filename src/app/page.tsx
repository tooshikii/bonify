import Link from "next/link";

const USERS = [
  "user_1001","user_1002","user_1003","user_1004","user_1005",
  "user_1006","user_1007","user_1008","user_1009","user_1010",
];

export default function HomePage() {
  return (
    <main className="min-h-screen bg-gray-950 text-gray-100 flex flex-col items-center justify-center gap-8 p-8">
      <div className="text-center">
        <h1 className="text-3xl font-bold tracking-tight">Reliability Index Explorer</h1>
        <p className="mt-2 text-gray-400">Select a user to inspect their reliability score</p>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 w-full max-w-xl">
        {USERS.map((id) => (
          <Link
            key={id}
            href={`/users/${id}`}
            className="bg-gray-800 hover:bg-gray-700 border border-gray-700 rounded-lg px-4 py-3 text-sm font-mono text-center transition-colors"
          >
            {id}
          </Link>
        ))}
      </div>
    </main>
  );
}
