"use client";

interface ErrorPageProps {
  error: Error;
  reset: () => void;
}

export default function HomeError({ error, reset }: ErrorPageProps) {
  return (
    <main className="min-h-screen bg-gray-950 text-gray-100 flex flex-col items-center justify-center gap-6 p-8">
      <div className="text-center">
        <h1 className="text-3xl font-bold tracking-tight">Reliability Index Explorer</h1>
        <p className="mt-4 text-red-400">{error.message}</p>
      </div>
      <button
        onClick={reset}
        className="bg-gray-800 hover:bg-gray-700 border border-gray-700 rounded-lg px-6 py-2 text-sm transition-colors"
      >
        Try again
      </button>
    </main>
  );
}
