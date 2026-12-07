import React, { useMemo } from "react";
import { Alert, Pressable, ScrollView, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useTranslation } from "react-i18next";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import Button from "../../components/common/Button";
import EmptyState from "../../components/common/EmptyState";
import Loader from "../../components/common/Loader";
import Pill from "../../components/common/Pill";
import ProgressRing from "../../components/progress/ProgressRing";
import ScoreTrend from "../../components/progress/ScoreTrend";
import { useDeleteSemester, useGpaScale, useSemesters } from "../../hooks/useGpa";
import { useTheme } from "../../theme/useTheme";
import { accents } from "../../theme/accents";
import { cgpaSeries, cumulativeStats, fmt, SCALES, semesterStats, type ScaleKey } from "../../utils/gpa";
import type { HomeStackParamList } from "../../navigation/types";
import type { GpaSemester } from "../../types/gpa";

type Props = NativeStackScreenProps<HomeStackParamList, "Gpa">;

export default function GpaScreen({ navigation }: Props) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const { data, isLoading, isError, refetch } = useSemesters();
  const del = useDeleteSemester();
  const { scale, setScale } = useGpaScale();
  const max = SCALES[scale].max;

  const semesters = useMemo(() => data?.items ?? [], [data]);
  const cum = cumulativeStats(semesters, scale);
  const stats = semesters.map((s) => semesterStats(s.courses, scale));
  const trend = cgpaSeries(semesters, scale)
    .filter((v): v is number => v !== null)
    .map((v) => (v / max) * 100);

  const confirmDelete = (s: GpaSemester) =>
    Alert.alert(t("gpa.deleteTitle"), t("gpa.deleteText"), [
      { text: t("documents.cancel"), style: "cancel" },
      { text: t("tasks.delete"), style: "destructive", onPress: () => del.mutate(s.id) },
    ]);

  if (isLoading) return <Loader />;
  if (isError) {
    return (
      <View style={{ flex: 1, alignItems: "center", justifyContent: "center", padding: 24, backgroundColor: colors.background }}>
        <Text style={{ color: colors.danger, marginBottom: 12 }}>{t("gpa.loadError")}</Text>
        <Button title={t("documents.retry")} onPress={() => refetch()} />
      </View>
    );
  }

  const heroText = colors.onPrimary;
  const card = { backgroundColor: colors.card, borderColor: colors.border, borderWidth: 1, borderRadius: 22, padding: 16 };
  const scaleKeys: ScaleKey[] = ["et", "us"];
  const latestDelta = trend.length >= 2 ? ((trend[trend.length - 1] - trend[trend.length - 2]) / 100) * max : null;

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <ScrollView contentContainerStyle={{ padding: 20, gap: 18, paddingBottom: 24 }} showsVerticalScrollIndicator={false}>
        {/* scale */}
        <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
          <Text style={{ color: colors.muted, fontWeight: "700", fontSize: 13, marginRight: 4 }}>{t("gpa.scaleLabel")}</Text>
          {scaleKeys.map((k) => {
            const active = scale === k;
            return (
              <Pressable
                key={k}
                onPress={() => setScale(k)}
                style={{
                  paddingHorizontal: 14,
                  paddingVertical: 7,
                  borderRadius: 18,
                  backgroundColor: active ? colors.primary : colors.card,
                  borderWidth: 1,
                  borderColor: active ? colors.primary : colors.border,
                }}
              >
                <Text style={{ color: active ? colors.onPrimary : colors.text, fontWeight: "700", fontSize: 12 }}>
                  {k === "et" ? t("gpa.scaleEt") : t("gpa.scaleUs")}
                </Text>
              </Pressable>
            );
          })}
        </View>

        {/* CGPA hero */}
        <View style={{ backgroundColor: colors.primary, borderRadius: 28, padding: 20, gap: 16, overflow: "hidden" }}>
          <View style={{ position: "absolute", right: -40, top: -40, width: 160, height: 160, borderRadius: 80, backgroundColor: `${heroText}1A` }} />
          <View style={{ position: "absolute", left: -50, bottom: -60, width: 150, height: 150, borderRadius: 75, backgroundColor: `${heroText}12` }} />

          <View style={{ flexDirection: "row", alignItems: "center", gap: 18 }}>
            <ProgressRing percent={cum.cgpa === null ? 0 : (cum.cgpa / max) * 100} color={heroText} track={`${heroText}33`} size={118} stroke={11}>
              <Text style={{ color: heroText, fontSize: 30, fontWeight: "900" }}>{fmt(cum.cgpa)}</Text>
              <Text style={{ color: `${heroText}CC`, fontSize: 11, fontWeight: "700" }}>{t("gpa.outOf", { max: max.toFixed(2) })}</Text>
            </ProgressRing>
            <View style={{ flex: 1, gap: 12 }}>
              <Text style={{ color: heroText, fontSize: 18, fontWeight: "800" }}>{t("gpa.cgpa")}</Text>
              <View style={{ flexDirection: "row", gap: 18 }}>
                <View>
                  <Text style={{ color: heroText, fontSize: 22, fontWeight: "900" }}>{cum.credits % 1 === 0 ? cum.credits : cum.credits.toFixed(1)}</Text>
                  <Text style={{ color: `${heroText}CC`, fontSize: 12 }}>{t("gpa.credits")}</Text>
                </View>
                <View>
                  <Text style={{ color: heroText, fontSize: 22, fontWeight: "900" }}>{semesters.length}</Text>
                  <Text style={{ color: `${heroText}CC`, fontSize: 12 }}>{t("gpa.semesters")}</Text>
                </View>
              </View>
            </View>
          </View>
        </View>

        {semesters.length === 0 ? (
          <EmptyState title={t("gpa.emptyTitle")} text={t("gpa.emptyText")} icon="school-outline" />
        ) : (
          <>
            {/* CGPA trend */}
            {trend.length >= 2 ? (
              <View style={[card, { gap: 12 }]}>
                <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
                  <View style={{ width: 34, height: 34, borderRadius: 11, backgroundColor: `${colors.success}1F`, alignItems: "center", justifyContent: "center" }}>
                    <Ionicons name="trending-up" size={18} color={colors.success} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={{ color: colors.text, fontWeight: "800", fontSize: 16 }}>{t("gpa.trend")}</Text>
                    <Text style={{ color: colors.muted, fontSize: 12 }}>{t("gpa.trendHint")}</Text>
                  </View>
                  {latestDelta !== null ? (
                    <Pill
                      size="sm"
                      label={`${latestDelta > 0 ? "+" : ""}${latestDelta.toFixed(2)}`}
                      icon={latestDelta > 0 ? "arrow-up" : latestDelta < 0 ? "arrow-down" : "remove"}
                      color={latestDelta > 0 ? colors.success : latestDelta < 0 ? colors.danger : colors.muted}
                    />
                  ) : null}
                </View>
                <ScoreTrend values={trend} color={colors.primary} grid={colors.border} dotFill={colors.card} />
              </View>
            ) : null}

            {/* semesters */}
            <View style={{ gap: 10 }}>
              <Text style={{ color: colors.text, fontWeight: "800", fontSize: 16 }}>{t("gpa.semesters")}</Text>
              {semesters.map((s, i) => {
                const st = stats[i];
                const prev = stats.slice(0, i).reverse().find((p) => p.gpa !== null);
                const delta = st.gpa !== null && prev?.gpa != null ? st.gpa - prev.gpa : null;
                const good = st.gpa === null ? colors.muted : st.gpa >= max * 0.875 ? colors.success : st.gpa >= max * 0.5 ? colors.primary : colors.danger;
                return (
                  <Pressable
                    key={s.id}
                    onPress={() => navigation.navigate("GpaSemester", { semesterId: s.id })}
                    onLongPress={() => confirmDelete(s)}
                    style={({ pressed }) => [card, { flexDirection: "row", alignItems: "center", gap: 12, padding: 14, opacity: pressed ? 0.92 : 1 }]}
                  >
                    <View style={{ width: 52, height: 52, borderRadius: 16, backgroundColor: `${good}1F`, alignItems: "center", justifyContent: "center" }}>
                      <Text style={{ color: good, fontWeight: "900", fontSize: 17 }}>{fmt(st.gpa)}</Text>
                    </View>
                    <View style={{ flex: 1, gap: 3 }}>
                      <Text style={{ color: colors.text, fontWeight: "800", fontSize: 15 }} numberOfLines={1}>
                        {s.name}
                      </Text>
                      <Text style={{ color: colors.muted, fontSize: 12 }}>
                        {t("gpa.courseCount", { count: s.courses.length })} · {t("gpa.creditCount", { count: st.credits + st.pending })}
                      </Text>
                      {st.pending > 0 ? (
                        <Text style={{ color: accents.summary, fontSize: 12, fontWeight: "600" }}>{t("gpa.pendingCredits", { count: st.pending })}</Text>
                      ) : null}
                    </View>
                    {delta !== null ? (
                      <Pill
                        size="sm"
                        label={`${delta > 0 ? "+" : ""}${delta.toFixed(2)}`}
                        icon={delta > 0 ? "arrow-up" : delta < 0 ? "arrow-down" : "remove"}
                        color={delta > 0 ? colors.success : delta < 0 ? colors.danger : colors.muted}
                      />
                    ) : null}
                    <Ionicons name="chevron-forward" size={18} color={colors.muted} />
                  </Pressable>
                );
              })}
            </View>
          </>
        )}
      </ScrollView>

      <View style={{ flexDirection: "row", gap: 12, padding: 16, borderTopWidth: 1, borderTopColor: colors.border, backgroundColor: colors.background }}>
        <View style={{ flex: 1 }}>
          <Button title={t("gpa.planner")} variant="outline" onPress={() => navigation.navigate("GpaPlanner")} />
        </View>
        <View style={{ flex: 1 }}>
          <Button title={t("gpa.addSemester")} onPress={() => navigation.navigate("GpaSemester", {})} />
        </View>
      </View>
    </View>
  );
}