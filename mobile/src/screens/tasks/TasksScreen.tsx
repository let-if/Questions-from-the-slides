import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Alert, Pressable, ScrollView, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect } from "@react-navigation/native";
import { useTranslation } from "react-i18next";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import Button from "../../components/common/Button";
import EmptyState from "../../components/common/EmptyState";
import Loader from "../../components/common/Loader";
import NotificationNotice from "../../components/schedule/NotificationNotice";
import TaskCard from "./TaskCard";
import { useDeleteTask, useTasks, useToggleTask } from "../../hooks/useTasks";
import { dismissTaskNotifications } from "../../services/taskNotifications";
import { useTheme } from "../../theme/useTheme";
import { addDays, todayKey } from "../../utils/schedule";
import { groupOf, isOverdue, type TaskGroup } from "../../utils/tasks";
import type { HomeStackParamList } from "../../navigation/types";
import type { AcademicTask } from "../../types/task";

type Props = NativeStackScreenProps<HomeStackParamList, "Tasks">;
type Tab = "upcoming" | "done";
type TypeFilter = "ALL" | "ASSIGNMENT" | "EXAM";

const GROUP_ORDER: TaskGroup[] = ["overdue", "today", "tomorrow", "week", "later"];

function StatTile({ value, label, color }: { value: number; label: string; color: string }) {
  const { colors } = useTheme();
  return (
    <View
      style={{
        flex: 1,
        paddingVertical: 14,
        paddingHorizontal: 12,
        borderRadius: 18,
        backgroundColor: `${color}14`,
        borderWidth: 1,
        borderColor: `${color}33`,
        gap: 2,
      }}
    >
      <Text style={{ color, fontSize: 26, fontWeight: "900" }}>{value}</Text>
      <Text style={{ color: colors.muted, fontSize: 12, fontWeight: "600" }} numberOfLines={1}>
        {label}
      </Text>
    </View>
  );
}

export default function TasksScreen({ route, navigation }: Props) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const { data, isLoading, isError, refetch } = useTasks();
  const toggle = useToggleTask();
  const del = useDeleteTask();

  const [tab, setTab] = useState<Tab>("upcoming");
  const [filter, setFilter] = useState<TypeFilter>("ALL");
  const [highlight, setHighlight] = useState<string | undefined>(route.params?.highlightId);

  useEffect(() => {
    setHighlight(route.params?.highlightId);
  }, [route.params?.highlightId]);

  // opening the tracker = the reminders were seen, so clear them from the notification panel
  useFocusEffect(
    useCallback(() => {
      dismissTaskNotifications();
    }, [])
  );

  const items = useMemo(() => data?.items ?? [], [data]);
  const pending = items.filter((i) => !i.completedAt);
  const doneItems = items
    .filter((i) => i.completedAt)
    .sort((a, b) => (b.completedAt ?? "").localeCompare(a.completedAt ?? ""));

  const overdueCount = pending.filter(isOverdue).length;
  const weekCount = pending.filter((i) => !isOverdue(i) && i.dueDate <= addDays(todayKey(), 7)).length;

  const matches = (i: AcademicTask) => filter === "ALL" || i.type === filter;
  const grouped = GROUP_ORDER.map((g) => ({ group: g, items: pending.filter((i) => matches(i) && groupOf(i) === g) })).filter(
    (g) => g.items.length > 0
  );
  const doneShown = doneItems.filter(matches);

  const confirmDelete = (task: AcademicTask) =>
    Alert.alert(t("tasks.deleteTitle"), t("tasks.deleteText"), [
      { text: t("documents.cancel"), style: "cancel" },
      { text: t("tasks.delete"), style: "destructive", onPress: () => del.mutate(task.id) },
    ]);

  if (isLoading) return <Loader />;
  if (isError) {
    return (
      <View style={{ flex: 1, alignItems: "center", justifyContent: "center", padding: 24, backgroundColor: colors.background }}>
        <Text style={{ color: colors.danger, marginBottom: 12 }}>{t("tasks.loadError")}</Text>
        <Button title={t("documents.retry")} onPress={() => refetch()} />
      </View>
    );
  }

  const renderCard = (task: AcademicTask) => (
    <TaskCard
      key={task.id}
      task={task}
      highlighted={task.id === highlight}
      onPress={() => navigation.navigate("TaskEdit", { taskId: task.id })}
      onToggle={() => toggle.mutate({ id: task.id, completed: !task.completedAt })}
      onLongPress={() => confirmDelete(task)}
    />
  );

  const tabs: { key: Tab; label: string }[] = [
    { key: "upcoming", label: `${t("tasks.upcoming")} (${pending.length})` },
    { key: "done", label: `${t("tasks.completed")} (${doneItems.length})` },
  ];
  const filters: { key: TypeFilter; label: string }[] = [
    { key: "ALL", label: t("tasks.filterAll") },
    { key: "ASSIGNMENT", label: t("tasks.filterAssignments") },
    { key: "EXAM", label: t("tasks.filterExams") },
  ];

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <ScrollView contentContainerStyle={{ padding: 20, gap: 18, paddingBottom: 110 }} showsVerticalScrollIndicator={false}>
        <NotificationNotice />

        <View style={{ flexDirection: "row", gap: 10 }}>
          <StatTile value={pending.length} label={t("tasks.statPending")} color={colors.primary} />
          <StatTile value={weekCount} label={t("tasks.statWeek")} color="#F59E0B" />
          <StatTile value={overdueCount} label={t("tasks.statOverdue")} color={colors.danger} />
        </View>

        {/* tabs */}
        <View style={{ flexDirection: "row", backgroundColor: `${colors.muted}1A`, borderRadius: 16, padding: 4 }}>
          {tabs.map((tb) => {
            const active = tab === tb.key;
            return (
              <Pressable
                key={tb.key}
                onPress={() => setTab(tb.key)}
                style={{ flex: 1, alignItems: "center", paddingVertical: 10, borderRadius: 12, backgroundColor: active ? colors.card : "transparent" }}
              >
                <Text style={{ color: active ? colors.text : colors.muted, fontWeight: active ? "800" : "600", fontSize: 13 }}>{tb.label}</Text>
              </Pressable>
            );
          })}
        </View>

        {/* type filter */}
        <View style={{ flexDirection: "row", gap: 8 }}>
          {filters.map((f) => {
            const active = filter === f.key;
            return (
              <Pressable
                key={f.key}
                onPress={() => setFilter(f.key)}
                style={{
                  paddingHorizontal: 14,
                  paddingVertical: 8,
                  borderRadius: 20,
                  backgroundColor: active ? colors.primary : colors.card,
                  borderWidth: 1,
                  borderColor: active ? colors.primary : colors.border,
                }}
              >
                <Text style={{ color: active ? colors.onPrimary : colors.text, fontWeight: "600", fontSize: 13 }}>{f.label}</Text>
              </Pressable>
            );
          })}
        </View>

        {tab === "upcoming" ? (
          grouped.length === 0 ? (
            <EmptyState title={t("tasks.emptyUpcomingTitle")} text={t("tasks.emptyUpcomingText")} icon="checkmark-done-circle-outline" />
          ) : (
            grouped.map(({ group, items: list }) => (
              <View key={group} style={{ gap: 10 }}>
                <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
                  <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: group === "overdue" ? colors.danger : colors.primary }} />
                  <Text style={{ color: group === "overdue" ? colors.danger : colors.text, fontWeight: "800", fontSize: 15 }}>
                    {t(`tasks.group.${group}`)}
                  </Text>
                  <Text style={{ color: colors.muted, fontSize: 12, fontWeight: "700" }}>{list.length}</Text>
                </View>
                {list.map(renderCard)}
              </View>
            ))
          )
        ) : doneShown.length === 0 ? (
          <EmptyState title={t("tasks.emptyDoneTitle")} text={t("tasks.emptyDoneText")} icon="trophy-outline" />
        ) : (
          <View style={{ gap: 10 }}>{doneShown.map(renderCard)}</View>
        )}
      </ScrollView>

      <Pressable
        onPress={() => navigation.navigate("TaskEdit", {})}
        style={({ pressed }) => ({
          position: "absolute",
          right: 20,
          bottom: 24,
          flexDirection: "row",
          alignItems: "center",
          gap: 8,
          height: 54,
          paddingHorizontal: 20,
          borderRadius: 27,
          backgroundColor: colors.primary,
          opacity: pressed ? 0.92 : 1,
          elevation: 6,
          shadowColor: "#000000",
          shadowOpacity: 0.25,
          shadowRadius: 10,
          shadowOffset: { width: 0, height: 4 },
        })}
      >
        <Ionicons name="add" size={24} color={colors.onPrimary} />
        <Text style={{ color: colors.onPrimary, fontWeight: "800", fontSize: 15 }}>{t("tasks.add")}</Text>
      </Pressable>
    </View>
  );
}