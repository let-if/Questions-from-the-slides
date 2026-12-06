import { api } from "./client";
import type { ScheduleInput, ScheduleItem } from "../types/schedule";

export const scheduleApi = {
  list: async (from: string, to: string) =>
    (await api.get("/schedule", { params: { from, to } })).data.data as { items: ScheduleItem[] },

  create: async (input: ScheduleInput) => (await api.post("/schedule", input)).data.data as ScheduleItem,

  update: async ({ id, input }: { id: string; input: ScheduleInput }) =>
    (await api.put(`/schedule/${id}`, input)).data.data as ScheduleItem,

  remove: async (id: string) => {
    await api.delete(`/schedule/${id}`);
  },
};