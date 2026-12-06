// import { create } from "zustand";

// type SettingsState = { themeMode: "system" | "light" | "dark" };

// export const useSettingsStore = create<SettingsState>(() => ({ themeMode: "system" }));
import { create } from "zustand";
import AsyncStorage from "@react-native-async-storage/async-storage";
import i18n from "../i18n";

export type ThemeMode = "system" | "light" | "dark";
export type AppLang = "en" | "am";

const KEY = "settings";

type SettingsState = {
  themeMode: ThemeMode;
  language: AppLang | null; // null = follow the phone's language
  hydrated: boolean;
  hydrate: () => Promise<void>;
  setThemeMode: (mode: ThemeMode) => void;
  setLanguage: (lang: AppLang) => void;
};

const save = (themeMode: ThemeMode, language: AppLang | null) =>
  AsyncStorage.setItem(KEY, JSON.stringify({ themeMode, language })).catch(() => {});

export const useSettingsStore = create<SettingsState>((set, get) => ({
  themeMode: "system",
  language: null,
  hydrated: false,

  hydrate: async () => {
    try {
      const raw = await AsyncStorage.getItem(KEY);
      if (raw) {
        const saved = JSON.parse(raw);
        const themeMode: ThemeMode = ["system", "light", "dark"].includes(saved.themeMode) ? saved.themeMode : "system";
        const language: AppLang | null = saved.language === "en" || saved.language === "am" ? saved.language : null;
        if (language) await i18n.changeLanguage(language);
        set({ themeMode, language });
      }
    } catch {
      // ignore corrupted settings
    } finally {
      set({ hydrated: true });
    }
  },

  setThemeMode: (mode) => {
    set({ themeMode: mode });
    save(mode, get().language);
  },

  setLanguage: (lang) => {
    i18n.changeLanguage(lang);
    set({ language: lang });
    save(get().themeMode, lang);
  },
}));