import { create } from "zustand";
import { persist } from "zustand/middleware";
import { apiRequest } from "../lib/queryClient";

interface ProfileStore {
  profile: any | null;
  setProfile: (profile: any) => void;
  clearProfile: () => void;
  fetchProfile: () => Promise<void>;
  updateProfile: (data: any) => Promise<void>;
}

function getCurrentUserUid() {
  try {
    const user = JSON.parse(localStorage.getItem("firebaseUser") || "null");
    return user?.uid || "anon";
  } catch {
    return "anon";
  }
}

function getProfileStoreKey() {
  return `profile-store-${getCurrentUserUid()}`;
}

export function clearAllProfileStores() {
  Object.keys(localStorage).forEach((key) => {
    if (key.startsWith("profile-store-")) {
      localStorage.removeItem(key);
    }
  });
}

export const useProfileStore = create<ProfileStore>()(
  persist(
    (set, get) => ({
      profile: null,
      setProfile: (profile) => set({ profile }),
      clearProfile: () => set({ profile: null }),
      fetchProfile: async () => {
        const response = await apiRequest("GET", "/api/auth/profile");
        const data = await response.json();
        set({ profile: data });
      },
      updateProfile: async (data) => {
        await apiRequest("PUT", "/api/auth/profile", data);
        await get().fetchProfile();
      },
    }),
    {
      name: getProfileStoreKey(),
      getStorage: () => localStorage,
    }
  )
); 