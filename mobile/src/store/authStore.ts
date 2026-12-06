import { create } from "zustand";
import { secureStorage } from "../services/secureStorage";
import type { User } from "../types/user";

const SESSION_KEY = "session";

type Session = { user: User; accessToken: string; refreshToken: string };

type AuthState = {
  user: User | null;
  accessToken: string | null;
  refreshToken: string | null;
  hydrated: boolean;
  hydrate: () => Promise<void>;
  setSession: (session: Session) => Promise<void>;
  updateTokens: (accessToken: string, refreshToken: string) => Promise<void>;
  setUser: (user: User) => Promise<void>;
  logout: () => Promise<void>;
};

const persist = (s: Session) => secureStorage.set(SESSION_KEY, JSON.stringify(s));

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  accessToken: null,
  refreshToken: null,
  hydrated: false,

  hydrate: async () => {
    try {
      const raw = await secureStorage.get(SESSION_KEY);
      if (raw) {
        const s: Session = JSON.parse(raw);
        if (s.user && s.accessToken && s.refreshToken) set({ ...s });
      }
    } catch {
      await secureStorage.remove(SESSION_KEY);
    } finally {
      set({ hydrated: true });
    }
  },

  setSession: async (session) => {
    await persist(session);
    set({ ...session });
  },

  updateTokens: async (accessToken, refreshToken) => {
    const { user } = get();
    if (!user) return;
    await persist({ user, accessToken, refreshToken });
    set({ accessToken, refreshToken });
  },

  setUser: async (user) => {
    const { accessToken, refreshToken } = get();
    if (!accessToken || !refreshToken) return;
    await persist({ user, accessToken, refreshToken });
    set({ user });
  },

  logout: async () => {
    await secureStorage.remove(SESSION_KEY);
    set({ user: null, accessToken: null, refreshToken: null });
  },
}));