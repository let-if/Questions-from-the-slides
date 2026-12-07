import React, { useEffect, useMemo, useRef, useState } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useTranslation } from "react-i18next";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import Loader from "../../components/common/Loader";
import Pill from "../../components/common/Pill";
import { useGpaScale, useSemesters } from "../../hooks/useGpa";
import { useTheme } from "../../theme/useTheme";
import {
  cumulativeStats,
  fmt,
  minLetterFor,
  outcomeCgpa,
  planLetters,
  requiredGpa,
  SCALES,
  semestersNeeded,
} from "../../utils/gpa";
import type { HomeStackParamList } from "../../navigation/types";

type Props = NativeStackScreenProps<HomeStackParamList, "GpaPlanner">;

function Stepper({ value, label, display, onMinus, onPlus }: { value: number; label: string; display: string; onMinus: () => void; onPlus: () => void }) {
  const { colors } = useTheme();
  const btn = (icon: "remove" | "add", onPress: () => void) => (
    <Pressable
      onPress={onPress}
      hitSlop={8}
      style={{ width: 42, height: 42, borderRadius: 14, backgroundColor: `${colors.primary}1A`, alignItems: "center", justifyContent: "center" }}
    >
      <Ionicons name={icon} size={22} color={colors.primary} />
    </Pressable>
  );
  return (
    <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
      <Text style={{ color: colors.text, fontWeight: "700", flex: 1 }}>{label}</Text>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 14 }}>
        {btn("remove", onMinus)}
        <Text style={{ color: colors.text, fontSize: 22, fontWeight: "900", minWidth: 58, textAlign: "center" }}>{display}</Text>
        {btn("add", onPlus)}
      </View>
    </View>
  );
}

export default function GpaPlannerScreen(_props: Props) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const { scale } = useGpaScale();
  const { data, isLoading } = useSemesters();
  const max = SCALES[scale].max;

  const semesters = useMemo(() => data?.items ?? [], [data]);
  const base = cumulativeStats(semesters, scale);

  const [target, setTarget] = useState(3.5);
  const [credits, setCredits] = useState(15);

  // start from the next sensible target above the current CGPA
  const initialized = useRef(false);
  useEffect(() => {
    if (data && !initialized.current) {
      initialized.current = true;
      const current = base.cgpa ?? 0;
      setTarget(Math.min(max, Math.max(0.5, Math.ceil((current + 0.01) * 4) / 4)));
    }
  }, [data]); // eslint-disable-line react-hooks/exhaustive-deps

  if (isLoading) return <Loader />;

  const card = { backgroundColor: colors.card, borderColor: colors.border, borderWidth: 1, borderRadius: 22, padding: 16 };
  const required = requiredGpa(base, target, credits);
  const letters = planLetters(scale);
  const topLetter = letters[0];

  type Verdict = { kind: "secured" } | { kind: "need"; gpa: number; letter: string | null } | { kind: "no"; best: number; semesters: number | null };
  let verdict: Verdict;
  if (required <= 0) verdict = { kind: "secured" };
  else if (required > max + 1e-9) {
    verdict = { kind: "no", best: outcomeCgpa(base, topLetter, credits, scale), semesters: semestersNeeded(base, target, credits, max) };
  } else {
    verdict = { kind: "need", gpa: Math.min(max, Math.ceil(required * 100) / 100), letter: minLetterFor(required, scale) };
  }

  const tone = verdict.kind === "no" ? colors.danger : verdict.kind === "secured" ? colors.success : colors.primary;
  const chips = [2.5, 3, 3.5, 3.75, 4].filter((c) => c <= max);

  return (
    <ScrollView style={{ backgroundColor: colors.background }} contentContainerStyle={{ padding: 20, gap: 18, paddingBottom: 40 }} showsVerticalScrollIndicator={false}>
      <Text style={{ color: colors.muted, lineHeight: 21 }}>{t("gpa.plannerIntro")}</Text>

      {/* inputs */}
      <View style={[card, { gap: 16 }]}>
        <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
          <Text style={{ color: colors.muted, fontWeight: "700" }}>{t("gpa.current")}</Text>
          <Text style={{ color: colors.text, fontSize: 24, fontWeight: "900" }}>{fmt(base.cgpa)}</Text>
        </View>
        <View style={{ height: 1, backgroundColor: colors.border }} />

        <Stepper
          label={t("gpa.target")}
          value={target}
          display={target.toFixed(2)}
          onMinus={() => setTarget((v) => Math.max(0.25, Math.round((v - 0.05) * 100) / 100))}
          onPlus={() => setTarget((v) => Math.min(max, Math.round((v + 0.05) * 100) / 100))}
        />
        <View style={{ flexDirection: "row", gap: 8 }}>
          {chips.map((c) => {
            const active = Math.abs(target - c) < 0.001;
            return (
              <Pressable
                key={c}
                onPress={() => setTarget(c)}
                style={{
                  flex: 1,
                  alignItems: "center",
                  paddingVertical: 8,
                  borderRadius: 14,
                  backgroundColor: active ? colors.primary : "transparent",
                  borderWidth: 1.5,
                  borderColor: active ? colors.primary : colors.border,
                }}
              >
                <Text style={{ color: active ? colors.onPrimary : colors.text, fontWeight: "700", fontSize: 12 }}>{c.toFixed(2)}</Text>
              </Pressable>
            );
          })}
        </View>

        <View style={{ height: 1, backgroundColor: colors.border }} />
        <Stepper
          label={t("gpa.nextCredits")}
          value={credits}
          display={String(credits)}
          onMinus={() => setCredits((v) => Math.max(1, v - 1))}
          onPlus={() => setCredits((v) => Math.min(40, v + 1))}
        />
      </View>

      {/* verdict */}
      <View style={{ borderRadius: 26, padding: 20, gap: 8, backgroundColor: `${tone}14`, borderWidth: 1, borderColor: `${tone}40` }}>
        {verdict.kind === "secured" ? (
          <>
            <Ionicons name="shield-checkmark" size={34} color={tone} />
            <Text style={{ color: colors.text, fontSize: 20, fontWeight: "900" }}>{t("gpa.alreadyThere")}</Text>
            <Text style={{ color: colors.muted, lineHeight: 21 }}>{t("gpa.alreadyThereText")}</Text>
          </>
        ) : verdict.kind === "need" ? (
          <>
            <Text style={{ color: colors.muted, fontWeight: "700", fontSize: 13 }}>{t("gpa.required")}</Text>
            <Text style={{ color: tone, fontSize: 52, fontWeight: "900", lineHeight: 58 }}>{verdict.gpa.toFixed(2)}</Text>
            {verdict.letter ? (
              <Text style={{ color: colors.text, fontSize: 16, fontWeight: "700" }}>{t("gpa.needLetter", { grade: verdict.letter })}</Text>
            ) : null}
          </>
        ) : (
          <>
            <Ionicons name="alert-circle" size={34} color={tone} />
            <Text style={{ color: colors.text, fontSize: 20, fontWeight: "900" }}>{t("gpa.notReachable")}</Text>
            <Text style={{ color: colors.muted, lineHeight: 21 }}>
              {t("gpa.notReachableText", { grade: topLetter, value: verdict.best.toFixed(2) })}
            </Text>
            {verdict.semesters !== null ? (
              <Text style={{ color: colors.text, fontWeight: "700" }}>{t("gpa.semestersNeeded", { count: verdict.semesters })}</Text>
            ) : null}
          </>
        )}
      </View>

      {/* what if */}
      <View style={{ gap: 10 }}>
        <View>
          <Text style={{ color: colors.text, fontWeight: "800", fontSize: 16 }}>{t("gpa.whatIf")}</Text>
          <Text style={{ color: colors.muted, fontSize: 12 }}>{t("gpa.whatIfHint")}</Text>
        </View>
        {letters.map((l) => {
          const result = outcomeCgpa(base, l, credits, scale);
          const reaches = result + 1e-9 >= target;
          return (
            <View key={l} style={[card, { flexDirection: "row", alignItems: "center", gap: 12, padding: 12 }]}>
              <View style={{ width: 44, height: 44, borderRadius: 14, backgroundColor: reaches ? `${colors.success}1F` : `${colors.muted}1F`, alignItems: "center", justifyContent: "center" }}>
                <Text style={{ color: reaches ? colors.success : colors.muted, fontWeight: "900", fontSize: 16 }}>{l}</Text>
              </View>
              <Text style={{ flex: 1, color: colors.text, fontSize: 20, fontWeight: "800" }}>{result.toFixed(2)}</Text>
              {reaches ? <Pill size="sm" label={t("gpa.reachesTarget")} icon="checkmark-circle" color={colors.success} /> : null}
            </View>
          );
        })}
      </View>
    </ScrollView>
  );
}