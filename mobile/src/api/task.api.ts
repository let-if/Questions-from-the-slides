import { api } from "./client";
import type { AcademicTask, TaskInput } from "../types/task";

export const taskApi = {
  list: async () => (await api.get("/tasks")).data.data as { items: AcademicTask[] },

  create: async (input: TaskInput) => (await api.post("/tasks", input)).data.data as AcademicTask,

  update: async ({ id, input }: { id: string; input: TaskInput }) =>
    (await api.put(`/tasks/${id}`, input)).data.data as AcademicTask,

  setCompleted: async ({ id, completed }: { id: string; completed: boolean }) =>
    (await api.patch(`/tasks/${id}/complete`, { completed })).data.data as AcademicTask,

  remove: async (id: string) => {
    await api.delete(`/tasks/${id}`);
  },
};