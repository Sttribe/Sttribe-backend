import { create } from "zustand";
import { persist } from "zustand/middleware";
import { apiRequest } from "../lib/queryClient";

interface TribeStore {
  tribes: any[] | null;
  setTribes: (tribes: any[]) => void;
  clearTribes: () => void;
  fetchTribes: () => Promise<void>;
}

export const useTribeStore = create<TribeStore>()(
  persist(
    (set) => ({
      tribes: null,
      setTribes: (tribes) => set({ tribes }),
      clearTribes: () => set({ tribes: null }),
      fetchTribes: async () => {
        const response = await apiRequest('GET', '/api/tribes');
        const data = await response.json();
        set({ tribes: data });
      },
    }),
    { name: "tribe-store" }
  )
);
