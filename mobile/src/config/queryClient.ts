import axios from "axios";
import { AppState } from "react-native";
import NetInfo from "@react-native-community/netinfo";
import { focusManager, onlineManager, QueryClient } from "@tanstack/react-query";

// React Query learns about the phone's connection...
onlineManager.setEventListener((setOnline) =>
  NetInfo.addEventListener((state) => setOnline(state.isConnected !== false))
);

// ...and about the app coming back to the foreground (refreshes stale screens)
focusManager.setEventListener((handleFocus) => {
  const sub = AppState.addEventListener("change", (status) => handleFocus(status === "active"));
  return () => sub.remove();
});

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      // try the request even when offline, so screens show an error with "Try again"
      // instead of waiting forever
      networkMode: "offlineFirst",
      retry: (failureCount, error) => {
        // 4xx errors (not found, forbidden, ...) will not fix themselves
        if (axios.isAxiosError(error) && error.response && error.response.status < 500) return false;
        return failureCount < 2;
      },
    },
    // buttons fail immediately with a clear message instead of spinning while offline
    mutations: { networkMode: "always" },
  },
});
// wake a sleeping server (Render free tier) while the user is still on the first screen
import { api } from "../api/client";
api.get("/health").catch(() => {});