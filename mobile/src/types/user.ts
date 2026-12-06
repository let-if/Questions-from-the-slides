export type AppLanguage = "EN" | "AM" | "OM";

export interface User {
  id: string;
  name: string;
  email: string;
  university?: string | null;
  department?: string | null;
  language: AppLanguage;
}