import { create } from "zustand";
import { persist } from "zustand/middleware";
import { apiRequest } from "../lib/queryClient";
import { User } from "firebase/auth";

interface TribeStore {
  tribes: any[] | null;
  setTribes: (tribes: any[]) => void;
  clearTribes: () => void;
  fetchTribes: () => Promise<void>;
}

// Helper to get the current user's UID from localStorage (set by your auth logic)
function getCurrentUserUid() {
  try {
    const user = JSON.parse(localStorage.getItem("firebaseUser") || "null");
    return user?.uid || "anon";
  } catch {
    return "anon";
  }
}

// Custom storage key for each user
function getTribeStoreKey() {
  return `tribe-store-${getCurrentUserUid()}`;
}

// Helper to clear all tribe-store keys from localStorage
export function clearAllTribeStores() {
  Object.keys(localStorage).forEach((key) => {
    if (key.startsWith("tribe-store-")) {
      localStorage.removeItem(key);
    }
  });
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
    {
      name: getTribeStoreKey(),
      getStorage: () => localStorage,
    }
  )
);
