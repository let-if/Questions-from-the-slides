import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Alert, ScrollView, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect } from "@react-navigation/native";
import { useTranslation } from "react-i18next";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import Button from "../../components/common/Button";
import Loader from "../../components/common/Loader";
import MonthCalendar from "../../components/schedule/MonthCalendar";
import NotificationNotice from "../../components/schedule/NotificationNotice";
import ScheduleItemCard from "../../components/schedule/ScheduleItemCard";
import { useDeleteSchedule, useScheduleItems } from "../../hooks/useSchedule";
import { dismissScheduleNotifications } from "../../services/notifications";
import { useTheme } from "../../theme/useTheme";
import { formatDateLong, todayKey } from "../../utils/schedule";
import type { HomeStackParamList } from "../../navigation/types";
import type { ScheduleItem } from "../../types/schedule";

type Props = NativeStackScreenProps<HomeStackParamList, "Schedule">;

export default function ScheduleScreen({ route, navigation }: Props) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const { data, isLoading, isError, refetch } = useScheduleItems();
  const del = useDeleteSchedule();

  const [selected, setSelected] = useState(route.params?.date ?? todayKey());
  const [highlight, setHighlight] = useState<string | undefined>(route.params?.highlightId);

  // opened (or re-opened) from a notification
  useEffect(() => {
    if (route.params?.date) setSelected(route.params.date);
    setHighlight(route.params?.highlightId);
  }, [route.params?.date, route.params?.highlightId]);

  // looking at a day's schedule = its reminders were seen, so clear them from the notification panel
  useFocusEffect(
    useCallback(() => {
      dismissScheduleNotifications(selected);
    }, [selected])
  );

  const items = useMemo(() => data?.items ?? [], [data]);
  const marked = useMemo(() => {
    const m: Record<string, number> = {};
    items.forEach((i) => (m[i.date] = (m[i.date] ?? 0) + 1));
    return m;
  }, [items]);
  const dayItems = items.filter((i) => i.date === selected);

  const confirmDelete = (item: ScheduleItem) =>
    Alert.alert(t("plan.schedule.deleteTitle"), t("plan.schedule.deleteText"), [
      { text: t("documents.cancel"), style: "cancel" },
      { text: t("plan.schedule.delete"), style: "destructive", onPress: () => del.mutate(item.id) },
    ]);

  if (isLoading) return <Loader />;
  if (isError) {
    return (
      <View style={{ flex: 1, alignItems: "center", justifyContent: "center", padding: 24, backgroundColor: colors.background }}>
        <Text style={{ color: colors.danger, marginBottom: 12 }}>{t("plan.schedule.loadError")}</Text>
        <Button title={t("documents.retry")} onPress={() => refetch()} />
      </View>
    );
  }

  return (
    <ScrollView style={{ backgroundColor: colors.background }} contentContainerStyle={{ padding: 20, gap: 18, paddingBottom: 40 }}>
      <NotificationNotice />

      <MonthCalendar selected={selected} onSelect={setSelected} marked={marked} />

      <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
        <View style={{ flex: 1 }}>
          <Text style={{ color: colors.text, fontSize: 18, fontWeight: "800" }}>{formatDateLong(selected, t)}</Text>
          <Text style={{ color: colors.muted, fontSize: 12, marginTop: 2 }}>
            {t("plan.schedule.dayCount", { count: dayItems.length })}
          </Text>
        </View>
        <View style={{ width: 110 }}>
          <Button title={t("plan.schedule.add")} onPress={() => navigation.navigate("ScheduleEdit", { date: selected })} />
        </View>
      </View>

      {dayItems.length === 0 ? (
        <View style={{ alignItems: "center", gap: 8, paddingVertical: 28 }}>
          <View style={{ width: 72, height: 72, borderRadius: 36, backgroundColor: `${colors.primary}14`, alignItems: "center", justifyContent: "center" }}>
            <Ionicons name="calendar-outline" size={34} color={colors.primary} />
          </View>
          <Text style={{ color: colors.text, fontWeight: "800", fontSize: 16 }}>{t("plan.schedule.emptyTitle")}</Text>
          <Text style={{ color: colors.muted, textAlign: "center", lineHeight: 20 }}>{t("plan.schedule.emptyText")}</Text>
        </View>
      ) : (
        <View style={{ gap: 10 }}>
          {dayItems.map((item) => (
            <ScheduleItemCard
              key={item.id}
              item={item}
              highlighted={item.id === highlight}
              onPress={() => navigation.navigate("ScheduleEdit", { itemId: item.id })}
              onLongPress={() => confirmDelete(item)}
            />
          ))}
        </View>
      )}
    </ScrollView>
  );
}