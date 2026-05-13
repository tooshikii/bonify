"use client";

import { create } from "zustand";
import { fetchReliability } from "@/lib/api";
import type { Reliability } from "@/schemas/reliability";

interface ReliabilityStore {
  data: Reliability | null;
  isLoading: boolean;
  error: string | null;
  fetch: (userId: string, from: string) => Promise<void>;
}

export const useReliabilityStore = create<ReliabilityStore>((set) => ({
  data: null,
  isLoading: false,
  error: null,

  fetch: async (userId, from) => {
    set({ isLoading: true, error: null });
    try {
      const data = await fetchReliability(userId, from);
      set({ data, isLoading: false });
    } catch (e) {
      set({ error: (e as Error).message, isLoading: false });
    }
  },
}));
