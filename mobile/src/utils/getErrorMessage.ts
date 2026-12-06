import axios from "axios";

export function getErrorMessage(error: unknown, fallback = "Something went wrong"): string {
  if (axios.isAxiosError(error)) {
    if (!error.response) return "Cannot reach the server. Check your internet connection.";
    const data = error.response.data as { message?: string };
    return data?.message ?? fallback;
  }
  return fallback;
}