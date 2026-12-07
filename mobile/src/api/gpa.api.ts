import { api } from "./client";
import type { GpaSemester, SemesterInput } from "../types/gpa";

export const gpaApi = {
  list: async () => (await api.get("/gpa/semesters")).data.data as { items: GpaSemester[] },

  create: async (input: SemesterInput) => (await api.post("/gpa/semesters", input)).data.data as GpaSemester,

  update: async ({ id, input }: { id: string; input: SemesterInput }) =>
    (await api.put(`/gpa/semesters/${id}`, input)).data.data as GpaSemester,

  remove: async (id: string) => {
    await api.delete(`/gpa/semesters/${id}`);
  },
};