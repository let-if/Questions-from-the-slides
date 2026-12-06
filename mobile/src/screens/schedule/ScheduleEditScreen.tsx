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
import { useCreateSchedule, useDeleteSchedule, useScheduleItems, useUpdateSchedule } from "../../hooks/useSchedule";
import { ensurePermission } from "../../services/notifications";
import { useTheme } from "../../theme/useTheme";
import { getErrorMessage } from "../../utils/getErrorMessage";
import { formatDateLong, nextHour, REMIND_OPTIONS, reminderDate, todayKey } from "../../utils/schedule";
import type { HomeStackParamList } from "../../navigation/types";

type Props = NativeStackScreenProps<HomeStackParamList, "ScheduleEdit">;

export default function ScheduleEditScreen({ route, navigation }: Props) {
  const itemId = route.params?.itemId;
  const { t } = useTranslation();
  const { colors } = useTheme();

  const { data, isLoading } = useScheduleItems();
  const create = useCreateSchedule();
  const update = useUpdateSchedule();
  const del = useDeleteSchedule();

  const items = useMemo(() => data?.items ?? [], [data]);
  const existing = itemId ? items.find((i) => i.id === itemId) : undefined;

  const [title, setTitle] = useState("");
  const [note, setNote] = useState("");
  const [date, setDate] = useState(route.params?.date ?? todayKey());
  const [time, setTime] = useState(nextHour());
  const [remindBefore, setRemindBefore] = useState<number>(30);
  const [titleError, setTitleError] = useState<string | undefined>();

  // editing: fill the form once the item is available
  const filled = useRef(false);
  useEffect(() => {
    if (existing && !filled.current) {
      filled.current = true;
      setTitle(existing.title);
      setNote(existing.note ?? "");
      setDate(existing.date);
      setTime(existing.time);
      setRemindBefore(existing.remindBefore);
    }
  }, [existing]);

  useEffect(() => {
    navigation.setOptions({ title: itemId ? t("plan.schedule.editTitle") : t("plan.schedule.newTitle") });
  }, [navigation, itemId, t]);

  const marked = useMemo(() => {
    const m: Record<string, number> = {};
    items.forEach((i) => (m[i.date] = (m[i.date] ?? 0) + 1));
    return m;
  }, [items]);

  const busy = create.isPending || update.isPending;
  const when = reminderDate({ date, time, remindBefore });
  const passed = when.getTime() <= Date.now();

  if (itemId && isLoading) return <Loader />;
  if (itemId && !isLoading && !existing) {
    return (
      <View style={{ flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: colors.background, padding: 24 }}>
        <Text style={{ color: colors.danger }}>{t("plan.schedule.notFound")}</Text>
      </View>
    );
  }

  const save = async () => {
    if (!title.trim()) return setTitleError(t("plan.schedule.titleRequired"));
    setTitleError(undefined);

    // ask for notification permission first (prompts only the first time)
    const permission = await ensurePermission();
    const input = { title: title.trim(), note: note.trim() || null, date, time, remindBefore };

    const finish = () => {
      if (permission === "granted") return navigation.goBack();
      Alert.alert(t("plan.schedule.notifOffTitle"), t("plan.schedule.savedNoNotif"), [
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

    if (itemId) update.mutate({ id: itemId, input }, { onSuccess: finish });
    else create.mutate(input, { onSuccess: finish });
  };

  const confirmDelete = () =>
    Alert.alert(t("plan.schedule.deleteTitle"), t("plan.schedule.deleteText"), [
      { text: t("documents.cancel"), style: "cancel" },
      {
        text: t("plan.schedule.delete"),
        style: "destructive",
        onPress: () => itemId && del.mutate(itemId, { onSuccess: () => navigation.goBack() }),
      },
    ]);

  const label = (text: string) => (
    <Text style={{ color: colors.text, fontSize: 13, fontWeight: "700", marginBottom: 8 }}>{text}</Text>
  );

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <ScrollView contentContainerStyle={{ padding: 20, gap: 20, paddingBottom: 32 }} keyboardShouldPersistTaps="handled">
        <View>
          <Input
            label={t("plan.schedule.titleLabel")}
            value={title}
            onChangeText={(v) => {
              setTitle(v);
              if (titleError) setTitleError(undefined);
            }}
            error={titleError}
            placeholder={t("plan.schedule.titlePlaceholder")}
            leftIcon="create-outline"
            maxLength={120}
            editable={!busy}
          />
          <Input
            label={t("plan.schedule.noteLabel")}
            value={note}
            onChangeText={setNote}
            placeholder={t("plan.schedule.notePlaceholder")}
            multiline
            maxLength={500}
            editable={!busy}
          />
        </View>

        <View>
          {label(t("plan.schedule.dateLabel"))}
          <MonthCalendar selected={date} onSelect={setDate} marked={marked} />
          <Text style={{ color: colors.primary, fontWeight: "700", marginTop: 10, textAlign: "center" }}>
            {formatDateLong(date, t)}
          </Text>
        </View>

        <View>
          {label(t("plan.schedule.timeLabel"))}
          <TimePicker value={time} onChange={setTime} />
        </View>

        <View>
          {label(t("plan.schedule.reminderLabel"))}
          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
            {REMIND_OPTIONS.map((opt) => {
              const active = remindBefore === opt;
              return (
                <Pressable
                  key={opt}
                  onPress={() => setRemindBefore(opt)}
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
                  <Ionicons name="notifications-outline" size={15} color={active ? colors.onPrimary : colors.muted} />
                  <Text style={{ color: active ? colors.onPrimary : colors.text, fontWeight: "600", fontSize: 13 }}>
                    {t(`plan.remind.${opt}`)}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              gap: 8,
              marginTop: 12,
              padding: 12,
              borderRadius: 14,
              backgroundColor: passed ? `${colors.danger}14` : `${colors.success}14`,
            }}
          >
            <Ionicons name={passed ? "alert-circle" : "checkmark-circle"} size={18} color={passed ? colors.danger : colors.success} />
            <Text style={{ flex: 1, color: passed ? colors.danger : colors.text, fontSize: 13, lineHeight: 19 }}>
              {passed
                ? t("plan.schedule.timePassed")
                : t("plan.schedule.willNotify", { when: t(`plan.remind.${remindBefore}`).toLowerCase() })}
            </Text>
          </View>
        </View>

        {create.isError || update.isError ? (
          <Text style={{ color: colors.danger }}>{getErrorMessage(create.error ?? update.error)}</Text>
        ) : null}

        {itemId ? (
          <Pressable
            onPress={confirmDelete}
            disabled={del.isPending}
            style={{ flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8, paddingVertical: 12, opacity: del.isPending ? 0.5 : 1 }}
          >
            <Ionicons name="trash-outline" size={18} color={colors.danger} />
            <Text style={{ color: colors.danger, fontWeight: "700" }}>{t("plan.schedule.delete")}</Text>
          </Pressable>
        ) : null}
      </ScrollView>

      <View style={{ padding: 16, borderTopWidth: 1, borderTopColor: colors.border, backgroundColor: colors.background }}>
        <Button title={itemId ? t("plan.schedule.saveChanges") : t("plan.schedule.save")} onPress={save} loading={busy} />
      </View>
    </View>
  );
}