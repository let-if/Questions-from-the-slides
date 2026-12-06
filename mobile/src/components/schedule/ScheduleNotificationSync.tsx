import { useEffect, useRef } from "react";
import { AppState } from "react-native";
import { useTranslation } from "react-i18next";
import { useScheduleItems } from "../../hooks/useSchedule";
import { cancelScheduleNotifications, syncScheduleNotifications } from "../../services/notifications";
import type { ScheduleItem } from "../../types/schedule";

// keeps the phone's scheduled reminders equal to the user's schedule
export default function ScheduleNotificationSync() {
  const { t, i18n } = useTranslation();
  const { data } = useScheduleItems();
  const itemsRef = useRef<ScheduleItem[] | null>(null);
  itemsRef.current = data?.items ?? null;

  // schedule changed (or language changed, so the text is translated)
  useEffect(() => {
    if (data) syncScheduleNotifications(data.items, t);
  }, [data, i18n.language]); // eslint-disable-line react-hooks/exhaustive-deps

  // app comes back to the foreground (also covers permission changes in system settings)
  useEffect(() => {
    const sub = AppState.addEventListener("change", (s) => {
      if (s === "active" && itemsRef.current) syncScheduleNotifications(itemsRef.current, t);
    });
    return () => sub.remove();
  }, [t]);

  // logout: stop reminders of this account
  useEffect(
    () => () => {
      cancelScheduleNotifications();
    },
    []
  );

  return null;
}