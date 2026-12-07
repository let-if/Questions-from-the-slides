import { create } from "zustand";
import AsyncStorage from "@react-native-async-storage/async-storage";
import type { ScaleKey } from "../utils/gpa";

const KEY = "gpa-scale";

type State = {
  scale: ScaleKey;
  loaded: boolean;
  hydrate: () => Promise<void>;
  setScale: (scale: ScaleKey) => void;
};

export const useGpaStore = create<State>((set) => ({
  scale: "et",
  loaded: false,

  hydrate: async () => {
    try {
      const saved = await AsyncStorage.getItem(KEY);
      if (saved === "et" || saved === "us") set({ scale: saved });
    } catch {
      // keep the default
    } finally {
      set({ loaded: true });
    }
  },

  setScale: (scale) => {
    set({ scale });
    AsyncStorage.setItem(KEY, scale).catch(() => {});
  },
}));