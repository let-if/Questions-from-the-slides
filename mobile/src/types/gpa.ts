export interface GpaCourse {
  id: string;
  name: string;
  credits: number;
  grade: string | null;
}

export interface GpaSemester {
  id: string;
  name: string;
  sortOrder: number;
  createdAt: string;
  courses: GpaCourse[];
}

export interface SemesterInput {
  name: string;
  courses: { name: string; credits: number; grade: string | null }[];
}