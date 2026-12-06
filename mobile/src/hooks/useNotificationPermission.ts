import { useCallback, useEffect, useState } from "react";
import { AppState } from "react-native";
import { getPermission, type PermissionState } from "../services/notifications";

export function useNotificationPermission() {
  const [state, setState] = useState<PermissionState | null>(null);

  const refresh = useCallback(async () => {
    try {
      setState(await getPermission());
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    refresh();
    // re-check when the user comes back from the system settings
    const sub = AppState.addEventListener("change", (s) => {
      if (s === "active") refresh();
    });
    return () => sub.remove();
  }, [refresh]);

  return { state, refresh };
}