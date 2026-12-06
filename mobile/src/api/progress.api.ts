import { api } from "./client";
import type { ProgressData } from "../types/progress";

export const progressApi = {
  get: async () => (await api.get("/progress")).data.data as ProgressData,
};