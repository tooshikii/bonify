"use client";

import { useRouter } from "next/navigation";

export function ReliabilityOverviewError({ message }: { message: string }) {
  const router = useRouter();
  return (
    <div className="bg-gray-800 border border-gray-700 rounded-xl p-6 flex flex-col items-center justify-center gap-3 min-h-[160px]">
      <p className="text-red-400 text-sm">{message}</p>
      <button
        onClick={() => router.refresh()}
        className="text-sm px-4 py-2 bg-gray-700 hover:bg-gray-600 text-gray-100 rounded-lg transition-colors"
      >
        Reload
      </button>
    </div>
  );
}
