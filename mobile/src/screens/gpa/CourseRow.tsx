import React from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useTranslation } from "react-i18next";
import Input from "../../components/common/Input";
import { useTheme } from "../../theme/useTheme";

export type CourseDraft = { key: string; name: string; credits: number; grade: string | null };

type Props = {
  index: number;
  row: CourseDraft;
  letters: string[];
  onChange: (patch: Partial<CourseDraft>) => void;
  onRemove: () => void;
  canRemove: boolean;
};

const showCredits = (n: number) => (Number.isInteger(n) ? String(n) : n.toFixed(1));

export default function CourseRow({ index, row, letters, onChange, onRemove, canRemove }: Props) {
  const { t } = useTranslation();
  const { colors } = useTheme();

  const bump = (d: number) => onChange({ credits: Math.min(30, Math.max(0.5, Math.round((row.credits + d) * 2) / 2)) });

  const stepBtn = (icon: "remove" | "add", onPress: () => void) => (
    <Pressable
      onPress={onPress}
      hitSlop={8}
      style={{ width: 38, height: 38, borderRadius: 12, backgroundColor: `${colors.primary}1A`, alignItems: "center", justifyContent: "center" }}
    >
      <Ionicons name={icon} size={20} color={colors.primary} />
    </Pressable>
  );

  return (
    <View style={{ backgroundColor: colors.card, borderColor: colors.border, borderWidth: 1, borderRadius: 20, padding: 14, gap: 14 }}>
      <View style={{ flexDirection: "row", alignItems: "center" }}>
        <View style={{ width: 28, height: 28, borderRadius: 14, backgroundColor: `${colors.primary}1F`, alignItems: "center", justifyContent: "center" }}>
          <Text style={{ color: colors.primary, fontWeight: "800", fontSize: 13 }}>{index + 1}</Text>
        </View>
        <Text style={{ flex: 1, marginLeft: 10, color: colors.text, fontWeight: "800" }}>{t("gpa.course")}</Text>
        {canRemove ? (
          <Pressable onPress={onRemove} hitSlop={10}>
            <Ionicons name="trash-outline" size={20} color={colors.danger} />
          </Pressable>
        ) : null}
      </View>

      <Input
        value={row.name}
        onChangeText={(name) => onChange({ name })}
        placeholder={t("gpa.coursePlaceholder")}
        leftIcon="book-outline"
        maxLength={80}
        style={{ marginBottom: 0 }}
      />

      <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
        <Text style={{ color: colors.muted, fontWeight: "700", fontSize: 13 }}>{t("gpa.creditsLabel")}</Text>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 14 }}>
          {stepBtn("remove", () => bump(-0.5))}
          <Text style={{ color: colors.text, fontSize: 20, fontWeight: "900", minWidth: 36, textAlign: "center" }}>{showCredits(row.credits)}</Text>
          {stepBtn("add", () => bump(0.5))}
        </View>
      </View>

      <View style={{ gap: 8 }}>
        <Text style={{ color: colors.muted, fontWeight: "700", fontSize: 13 }}>{t("gpa.grade")}</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }} keyboardShouldPersistTaps="handled">
          {[null, ...letters].map((g) => {
            const active = row.grade === g;
            return (
              <Pressable
                key={g ?? "none"}
                onPress={() => onChange({ grade: g })}
                style={{
                  minWidth: 46,
                  alignItems: "center",
                  paddingHorizontal: 12,
                  paddingVertical: 9,
                  borderRadius: 14,
                  backgroundColor: active ? colors.primary : "transparent",
                  borderWidth: 1.5,
                  borderColor: active ? colors.primary : colors.border,
                }}
              >
                <Text style={{ color: active ? colors.onPrimary : g ? colors.text : colors.muted, fontWeight: "800" }}>{g ?? "—"}</Text>
              </Pressable>
            );
          })}
        </ScrollView>
        {row.grade === null ? <Text style={{ color: colors.muted, fontSize: 12 }}>{t("gpa.notGraded")}</Text> : null}
      </View>
    </View>
  );
}