import { useQueryClient } from "@tanstack/react-query";
import { authApi } from "../api/auth.api";
import { useAuthStore } from "../store/authStore";

export function useLogout() {
  const queryClient = useQueryClient();

  return async () => {
    const refreshToken = useAuthStore.getState().refreshToken;
    if (refreshToken) {
      try {
        await authApi.logout(refreshToken); // revoke on the server
      } catch {
        // offline? still log out locally
      }
    }
    await useAuthStore.getState().logout();
    queryClient.clear(); // remove cached data of the old user
  };
}