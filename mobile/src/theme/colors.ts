export const lightColors = {
  background: "#F7F8FC",
  card: "#FFFFFF",
  text: "#111827",
  muted: "#6B7280",
  primary: "#4F46E5",
  onPrimary: "#FFFFFF",
  border: "#E5E7EB",
  danger: "#DC2626",
  success: "#16A34A",
};

export const darkColors: typeof lightColors = {
  background: "#0F172A",
  card: "#1E293B",
  text: "#F1F5F9",
  muted: "#94A3B8",
  primary: "#818CF8",
  onPrimary: "#0F172A",
  border: "#334155",
  danger: "#F87171",
  success: "#4ADE80",
};

export type Colors = typeof lightColors;