import { useEffect, useRef } from "react";
import { AppState } from "react-native";
import { useTranslation } from "react-i18next";
import { useTasks } from "../../hooks/useTasks";
import { cancelTaskNotifications, syncTaskNotifications } from "../../services/taskNotifications";
import type { AcademicTask } from "../../types/task";

// keeps the phone's deadline reminders equal to the user's deadlines
export default function TaskNotificationSync() {
  const { t, i18n } = useTranslation();
  const { data } = useTasks();
  const itemsRef = useRef<AcademicTask[] | null>(null);
  itemsRef.current = data?.items ?? null;

  useEffect(() => {
    if (data) syncTaskNotifications(data.items, t);
  }, [data, i18n.language]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const sub = AppState.addEventListener("change", (s) => {
      if (s === "active" && itemsRef.current) syncTaskNotifications(itemsRef.current, t);
    });
    return () => sub.remove();
  }, [t]);

  useEffect(
    () => () => {
      cancelTaskNotifications();
    },
    []
  );

  return null;
}