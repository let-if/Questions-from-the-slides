import React, { useEffect, useMemo, useRef, useState } from "react";
import { Alert, Pressable, ScrollView, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useTranslation } from "react-i18next";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import Button from "../../components/common/Button";
import Input from "../../components/common/Input";
import Loader from "../../components/common/Loader";
import CourseRow, { type CourseDraft } from "./CourseRow";
import { useCreateSemester, useDeleteSemester, useGpaScale, useSemesters, useUpdateSemester } from "../../hooks/useGpa";
import { accents } from "../../theme/accents";
import { useTheme } from "../../theme/useTheme";
import { fmt, SCALES, semesterStats } from "../../utils/gpa";
import { getErrorMessage } from "../../utils/getErrorMessage";
import type { HomeStackParamList } from "../../navigation/types";

type Props = NativeStackScreenProps<HomeStackParamList, "GpaSemester">;

export default function GpaSemesterScreen({ route, navigation }: Props) {
  const semesterId = route.params?.semesterId;
  const { t } = useTranslation();
  const { colors } = useTheme();
  const { scale } = useGpaScale();

  const { data, isLoading } = useSemesters();
  const create = useCreateSemester();
  const update = useUpdateSemester();
  const del = useDeleteSemester();

  const semesters = useMemo(() => data?.items ?? [], [data]);
  const existing = semesterId ? semesters.find((s) => s.id === semesterId) : undefined;

  const counter = useRef(0);
  const newRow = (): CourseDraft => ({ key: `c${counter.current++}`, name: "", credits: 3, grade: null });

  const [name, setName] = useState("");
  const [rows, setRows] = useState<CourseDraft[]>(() => [newRow()]);
  const [error, setError] = useState<string | undefined>();

  // editing: fill the form once
  const filled = useRef(false);
  useEffect(() => {
    if (existing && !filled.current) {
      filled.current = true;
      setName(existing.name);
      setRows(
        existing.courses.length
          ? existing.courses.map((c) => ({ key: `c${counter.current++}`, name: c.name, credits: c.credits, grade: c.grade }))
          : [newRow()]
      );
    }
  }, [existing]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    navigation.setOptions({ title: semesterId ? t("gpa.editSemester") : t("gpa.addSemester") });
  }, [navigation, semesterId, t]);

  const stats = semesterStats(rows, scale);
  const busy = create.isPending || update.isPending;
  const defaultName = `${t("gpa.semesterWord")} ${semesters.length + 1}`;

  if (semesterId && isLoading) return <Loader />;
  if (semesterId && !isLoading && !existing) {
    return (
      <View style={{ flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: colors.background, padding: 24 }}>
        <Text style={{ color: colors.danger }}>{t("gpa.loadError")}</Text>
      </View>
    );
  }

  const patchRow = (key: string, patch: Partial<CourseDraft>) =>
    setRows((r) => r.map((row) => (row.key === key ? { ...row, ...patch } : row)));

  const save = () => {
    if (rows.length === 0) return setError(t("gpa.needCourse"));
    setError(undefined);

    const input = {
      name: name.trim() || (existing ? existing.name : defaultName),
      courses: rows.map((r, i) => ({ name: r.name.trim() || `${t("gpa.course")} ${i + 1}`, credits: r.credits, grade: r.grade })),
    };
    const done = () => navigation.goBack();

    if (semesterId) update.mutate({ id: semesterId, input }, { onSuccess: done });
    else create.mutate(input, { onSuccess: done });
  };

  const confirmDelete = () =>
    Alert.alert(t("gpa.deleteTitle"), t("gpa.deleteText"), [
      { text: t("documents.cancel"), style: "cancel" },
      {
        text: t("tasks.delete"),
        style: "destructive",
        onPress: () => semesterId && del.mutate(semesterId, { onSuccess: () => navigation.goBack() }),
      },
    ]);

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <ScrollView contentContainerStyle={{ padding: 20, gap: 16, paddingBottom: 32 }} keyboardShouldPersistTaps="handled">
        <Input
          label={t("gpa.semesterName")}
          value={name}
          onChangeText={setName}
          placeholder={t("gpa.semesterPlaceholder")}
          leftIcon="calendar-outline"
          maxLength={60}
          editable={!busy}
          style={{ marginBottom: 0 }}
        />

        {/* live result */}
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            gap: 14,
            padding: 16,
            borderRadius: 22,
            backgroundColor: `${colors.primary}14`,
            borderWidth: 1,
            borderColor: `${colors.primary}33`,
          }}
        >
          <View style={{ flex: 1 }}>
            <Text style={{ color: colors.muted, fontWeight: "700", fontSize: 12 }}>{t("gpa.semesterGpa")}</Text>
            <Text style={{ color: colors.primary, fontSize: 36, fontWeight: "900" }}>{fmt(stats.gpa)}</Text>
          </View>
          <View style={{ alignItems: "flex-end", gap: 4 }}>
            <Text style={{ color: colors.text, fontWeight: "700", fontSize: 13 }}>{t("gpa.gradedCredits", { count: stats.credits })}</Text>
            {stats.pending > 0 ? (
              <Text style={{ color: accents.summary, fontWeight: "600", fontSize: 12 }}>{t("gpa.pendingCredits", { count: stats.pending })}</Text>
            ) : null}
            <Text style={{ color: colors.muted, fontSize: 12 }}>{t("gpa.outOf", { max: SCALES[scale].max.toFixed(2) })}</Text>
          </View>
        </View>

        {rows.map((row, i) => (
          <CourseRow
            key={row.key}
            index={i}
            row={row}
            letters={SCALES[scale].letters}
            canRemove={rows.length > 1}
            onChange={(patch) => patchRow(row.key, patch)}
            onRemove={() => setRows((r) => r.filter((x) => x.key !== row.key))}
          />
        ))}

        <Pressable
          onPress={() => setRows((r) => (r.length >= 20 ? r : [...r, newRow()]))}
          style={{
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "center",
            gap: 8,
            paddingVertical: 14,
            borderRadius: 18,
            borderWidth: 2,
            borderStyle: "dashed",
            borderColor: colors.primary,
          }}
        >
          <Ionicons name="add-circle" size={22} color={colors.primary} />
          <Text style={{ color: colors.primary, fontWeight: "800" }}>{t("gpa.addCourse")}</Text>
        </Pressable>

        {error || create.isError || update.isError ? (
          <Text style={{ color: colors.danger }}>{error ?? getErrorMessage(create.error ?? update.error)}</Text>
        ) : null}

        {semesterId ? (
          <Pressable
            onPress={confirmDelete}
            disabled={del.isPending}
            style={{ flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8, paddingVertical: 12, opacity: del.isPending ? 0.5 : 1 }}
          >
            <Ionicons name="trash-outline" size={18} color={colors.danger} />
            <Text style={{ color: colors.danger, fontWeight: "700" }}>{t("gpa.deleteSemester")}</Text>
          </Pressable>
        ) : null}
      </ScrollView>

      <View style={{ padding: 16, borderTopWidth: 1, borderTopColor: colors.border, backgroundColor: colors.background }}>
        <Button title={semesterId ? t("gpa.saveChanges") : t("gpa.saveSemester")} onPress={save} loading={busy} />
      </View>
    </View>
  );
}