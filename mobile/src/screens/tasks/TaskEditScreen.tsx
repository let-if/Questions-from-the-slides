import React, { useEffect, useMemo, useRef, useState } from "react";
import { Alert, Linking, Pressable, ScrollView, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useTranslation } from "react-i18next";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import Button from "../../components/common/Button";
import Input from "../../components/common/Input";
import Loader from "../../components/common/Loader";
import MonthCalendar from "../../components/schedule/MonthCalendar";
import TimePicker from "../../components/schedule/TimePicker";
import { useCreateTask, useDeleteTask, useTasks, useUpdateTask } from "../../hooks/useTasks";
import { ensurePermission } from "../../services/notifications";
import { accents } from "../../theme/accents";
import { useTheme } from "../../theme/useTheme";
import { getErrorMessage } from "../../utils/getErrorMessage";
import { formatDateLong, todayKey } from "../../utils/schedule";
import { TASK_REMIND } from "../../utils/tasks";
import type { HomeStackParamList } from "../../navigation/types";
import type { TaskType } from "../../types/task";

type Props = NativeStackScreenProps<HomeStackParamList, "TaskEdit">;

const DEFAULTS: Record<TaskType, { time: string; remind: number[] }> = {
  ASSIGNMENT: { time: "17:00", remind: [1440] },
  EXAM: { time: "09:00", remind: [1440, 60] },
};

export default function TaskEditScreen({ route, navigation }: Props) {
  const taskId = route.params?.taskId;
  const { t } = useTranslation();
  const { colors } = useTheme();

  const { data, isLoading } = useTasks();
  const create = useCreateTask();
  const update = useUpdateTask();
  const del = useDeleteTask();

  const items = useMemo(() => data?.items ?? [], [data]);
  const existing = taskId ? items.find((i) => i.id === taskId) : undefined;

  const [type, setType] = useState<TaskType>("ASSIGNMENT");
  const [title, setTitle] = useState("");
  const [course, setCourse] = useState("");
  const [note, setNote] = useState("");
  const [dueDate, setDueDate] = useState(route.params?.date ?? todayKey());
  const [dueTime, setDueTime] = useState(DEFAULTS.ASSIGNMENT.time);
  const [remind, setRemind] = useState<number[]>(DEFAULTS.ASSIGNMENT.remind);
  const [titleError, setTitleError] = useState<string | undefined>();

  const timeTouched = useRef(false);
  const remindTouched = useRef(false);

  // editing: fill the form once
  const filled = useRef(false);
  useEffect(() => {
    if (existing && !filled.current) {
      filled.current = true;
      timeTouched.current = true;
      remindTouched.current = true;
      setType(existing.type);
      setTitle(existing.title);
      setCourse(existing.course ?? "");
      setNote(existing.note ?? "");
      setDueDate(existing.dueDate);
      setDueTime(existing.dueTime);
      setRemind(existing.remindBefore);
    }
  }, [existing]);

  useEffect(() => {
    navigation.setOptions({ title: taskId ? t("tasks.editTitle") : t("tasks.newTitle") });
  }, [navigation, taskId, t]);

  const marked = useMemo(() => {
    const m: Record<string, number> = {};
    items.filter((i) => !i.completedAt).forEach((i) => (m[i.dueDate] = (m[i.dueDate] ?? 0) + 1));
    return m;
  }, [items]);

  const changeType = (next: TaskType) => {
    setType(next);
    // new type = sensible defaults, unless the user already picked their own
    if (!timeTouched.current) setDueTime(DEFAULTS[next].time);
    if (!remindTouched.current) setRemind(DEFAULTS[next].remind);
  };

  const toggleRemind = (lead: number) => {
    remindTouched.current = true;
    setRemind((r) => (r.includes(lead) ? r.filter((x) => x !== lead) : [...r, lead].sort((a, b) => a - b)));
  };

  const busy = create.isPending || update.isPending;

  if (taskId && isLoading) return <Loader />;
  if (taskId && !isLoading && !existing) {
    return (
      <View style={{ flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: colors.background, padding: 24 }}>
        <Text style={{ color: colors.danger }}>{t("tasks.notFound")}</Text>
      </View>
    );
  }

  const save = async () => {
    if (!title.trim()) return setTitleError(t("tasks.titleRequired"));
    setTitleError(undefined);

    // ask for notification permission first (prompts only the first time)
    const permission = remind.length > 0 ? await ensurePermission() : "granted";
    const input = {
      type,
      title: title.trim(),
      course: course.trim() || null,
      note: note.trim() || null,
      dueDate,
      dueTime,
      remindBefore: remind,
    };

    const finish = () => {
      if (permission === "granted") return navigation.goBack();
      Alert.alert(t("plan.schedule.notifOffTitle"), t("tasks.savedNoNotif"), [
        { text: t("plan.schedule.later"), style: "cancel", onPress: () => navigation.goBack() },
        {
          text: t("plan.schedule.notifOpenSettings"),
          onPress: () => {
            Linking.openSettings();
            navigation.goBack();
          },
        },
      ]);
    };

    if (taskId) update.mutate({ id: taskId, input }, { onSuccess: finish });
    else create.mutate(input, { onSuccess: finish });
  };

  const confirmDelete = () =>
    Alert.alert(t("tasks.deleteTitle"), t("tasks.deleteText"), [
      { text: t("documents.cancel"), style: "cancel" },
      {
        text: t("tasks.delete"),
        style: "destructive",
        onPress: () => taskId && del.mutate(taskId, { onSuccess: () => navigation.goBack() }),
      },
    ]);

  const label = (text: string, hint?: string) => (
    <View style={{ marginBottom: 8 }}>
      <Text style={{ color: colors.text, fontSize: 13, fontWeight: "700" }}>{text}</Text>
      {hint ? <Text style={{ color: colors.muted, fontSize: 12, marginTop: 2 }}>{hint}</Text> : null}
    </View>
  );

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <ScrollView contentContainerStyle={{ padding: 20, gap: 22, paddingBottom: 32 }} keyboardShouldPersistTaps="handled">
        {/* type */}
        <View>
          {label(t("tasks.typeLabel"))}
          <View style={{ flexDirection: "row", gap: 12 }}>
            {(["ASSIGNMENT", "EXAM"] as TaskType[]).map((tp) => {
              const active = type === tp;
              const color = tp === "EXAM" ? accents.slides : accents.cards;
              return (
                <Pressable
                  key={tp}
                  onPress={() => changeType(tp)}
                  style={{
                    flex: 1,
                    alignItems: "center",
                    gap: 8,
                    paddingVertical: 16,
                    borderRadius: 20,
                    backgroundColor: active ? `${color}1A` : colors.card,
                    borderWidth: 2,
                    borderColor: active ? color : colors.border,
                  }}
                >
                  <View style={{ width: 44, height: 44, borderRadius: 14, backgroundColor: active ? color : `${color}26`, alignItems: "center", justifyContent: "center" }}>
                    <Ionicons name={tp === "EXAM" ? "ribbon" : "document-text"} size={24} color={active ? "#FFFFFF" : color} />
                  </View>
                  <Text style={{ color: active ? color : colors.text, fontWeight: "800" }}>{t(`tasks.type.${tp}`)}</Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        {/* details */}
        <View>
          <Input
            label={t("tasks.titleLabel")}
            value={title}
            onChangeText={(v) => {
              setTitle(v);
              if (titleError) setTitleError(undefined);
            }}
            error={titleError}
            placeholder={t("tasks.titlePlaceholder")}
            leftIcon="create-outline"
            maxLength={120}
            editable={!busy}
          />
          <Input
            label={t("tasks.courseLabel")}
            value={course}
            onChangeText={setCourse}
            placeholder={t("tasks.coursePlaceholder")}
            leftIcon="school-outline"
            maxLength={80}
            editable={!busy}
          />
          <Input
            label={t("tasks.noteLabel")}
            value={note}
            onChangeText={setNote}
            placeholder={t("tasks.notePlaceholder")}
            multiline
            maxLength={500}
            editable={!busy}
          />
        </View>

        {/* date */}
        <View>
          {label(t("tasks.dueDateLabel"))}
          <MonthCalendar selected={dueDate} onSelect={setDueDate} marked={marked} />
          <Text style={{ color: colors.primary, fontWeight: "700", marginTop: 10, textAlign: "center" }}>{formatDateLong(dueDate, t)}</Text>
        </View>

        {/* time */}
        <View>
          {label(t("tasks.dueTimeLabel"))}
          <TimePicker
            value={dueTime}
            onChange={(v) => {
              timeTouched.current = true;
              setDueTime(v);
            }}
          />
        </View>

        {/* reminders */}
        <View>
          {label(t("tasks.remindersLabel"), t("tasks.remindersHint"))}
          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
            {TASK_REMIND.map((lead) => {
              const active = remind.includes(lead);
              return (
                <Pressable
                  key={lead}
                  onPress={() => toggleRemind(lead)}
                  style={{
                    flexDirection: "row",
                    alignItems: "center",
                    gap: 6,
                    paddingHorizontal: 14,
                    paddingVertical: 10,
                    borderRadius: 20,
                    backgroundColor: active ? colors.primary : colors.card,
                    borderWidth: 1.5,
                    borderColor: active ? colors.primary : colors.border,
                  }}
                >
                  <Ionicons name={active ? "notifications" : "notifications-outline"} size={15} color={active ? colors.onPrimary : colors.muted} />
                  <Text style={{ color: active ? colors.onPrimary : colors.text, fontWeight: "600", fontSize: 13 }}>{t(`tasks.remind${lead}`)}</Text>
                </Pressable>
              );
            })}
          </View>
          {remind.length === 0 ? (
            <Text style={{ color: colors.muted, fontSize: 12, marginTop: 10 }}>{t("tasks.noReminder")}</Text>
          ) : null}
        </View>

        {create.isError || update.isError ? (
          <Text style={{ color: colors.danger }}>{getErrorMessage(create.error ?? update.error)}</Text>
        ) : null}

        {taskId ? (
          <Pressable
            onPress={confirmDelete}
            disabled={del.isPending}
            style={{ flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8, paddingVertical: 12, opacity: del.isPending ? 0.5 : 1 }}
          >
            <Ionicons name="trash-outline" size={18} color={colors.danger} />
            <Text style={{ color: colors.danger, fontWeight: "700" }}>{t("tasks.delete")}</Text>
          </Pressable>
        ) : null}
      </ScrollView>

      <View style={{ padding: 16, borderTopWidth: 1, borderTopColor: colors.border, backgroundColor: colors.background }}>
        <Button title={taskId ? t("tasks.saveChanges") : t("tasks.save")} onPress={save} loading={busy} />
      </View>
    </View>
  );
}