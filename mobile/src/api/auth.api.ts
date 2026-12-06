import { api } from "./client";
import type { User } from "../types/user";

export type AuthResponse = { user: User; accessToken: string; refreshToken: string };

export const authApi = {
  register: async (data: { name: string; email: string; password: string }) =>
    (await api.post("/auth/register", data)).data.data as AuthResponse,

  login: async (data: { email: string; password: string }) =>
    (await api.post("/auth/login", data)).data.data as AuthResponse,

  me: async () => (await api.get("/auth/me")).data.data as User,

  logout: async (refreshToken: string) => api.post("/auth/logout", { refreshToken }),
};