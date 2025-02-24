import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import type { Profile } from "../types";

type ProfileStore = {
  profile: Profile | null;
  setProfile: (profile: Profile) => void;
  logout: () => void;
};
export const profileStore = create<ProfileStore>()(
  persist(
    (set) => ({
      profile: null,
      logout: () => set(() => ({ profile: null })),
      setProfile: (profile) => set(() => ({ profile })),
    }),
    {
      name: "profile", // name of the item in the storage (must be unique)
      storage: createJSONStorage(() => sessionStorage), // (optional) by default, 'localStorage' is used
    },
  ),
);
