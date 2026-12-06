import React, { useEffect, useMemo, useState } from "react";
import { Pressable, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useTranslation } from "react-i18next";
import { useTheme } from "../../theme/useTheme";
import { buildMonth, parseDateKey, todayKey } from "../../utils/schedule";

type Props = {
  selected: string;
  onSelect: (key: string) => void;
  marked?: Record<string, number>; // date -> number of plans (shows a dot)
};

export default function MonthCalendar({ selected, onSelect, marked = {} }: Props) {
  const { t } = useTranslation();
  const { colors } = useTheme();

  const start = parseDateKey(selected);
  const [view, setView] = useState({ year: start.getFullYear(), month: start.getMonth() });

  // follow the selected date when it moves to another month (for example from a notification)
  useEffect(() => {
    const d = parseDateKey(selected);
    setView((v) => (v.year === d.getFullYear() && v.month === d.getMonth() ? v : { year: d.getFullYear(), month: d.getMonth() }));
  }, [selected]);

  const cells = useMemo(() => buildMonth(view.year, view.month), [view]);
  const today = todayKey();

  const shift = (delta: number) =>
    setView((v) => {
      const d = new Date(v.year, v.month + delta, 1);
      return { year: d.getFullYear(), month: d.getMonth() };
    });

  const goToday = () => {
    const d = new Date();
    setView({ year: d.getFullYear(), month: d.getMonth() });
    onSelect(today);
  };

  const weeks = Array.from({ length: 6 }, (_, w) => cells.slice(w * 7, w * 7 + 7));

  return (
    <View style={{ backgroundColor: colors.card, borderRadius: 22, borderWidth: 1, borderColor: colors.border, padding: 12 }}>
      {/* month header */}
      <View style={{ flexDirection: "row", alignItems: "center", marginBottom: 8 }}>
        <Pressable onPress={() => shift(-1)} hitSlop={10} style={{ padding: 6 }}>
          <Ionicons name="chevron-back" size={22} color={colors.text} />
        </Pressable>
        <Text style={{ flex: 1, textAlign: "center", color: colors.text, fontWeight: "800", fontSize: 16 }}>
          {t(`plan.months.${view.month}`)} {view.year}
        </Text>
        <Pressable
          onPress={goToday}
          hitSlop={8}
          style={{ backgroundColor: `${colors.primary}1A`, borderRadius: 12, paddingHorizontal: 10, paddingVertical: 5, marginRight: 4 }}
        >
          <Text style={{ color: colors.primary, fontWeight: "700", fontSize: 12 }}>{t("plan.schedule.today")}</Text>
        </Pressable>
        <Pressable onPress={() => shift(1)} hitSlop={10} style={{ padding: 6 }}>
          <Ionicons name="chevron-forward" size={22} color={colors.text} />
        </Pressable>
      </View>

      {/* weekday names */}
      <View style={{ flexDirection: "row", marginBottom: 4 }}>
        {Array.from({ length: 7 }, (_, i) => (
          <Text key={i} style={{ flex: 1, textAlign: "center", color: colors.muted, fontSize: 11, fontWeight: "700" }}>
            {t(`progress.days.${i}`)}
          </Text>
        ))}
      </View>

      {/* days */}
      {weeks.map((week, w) => (
        <View key={w} style={{ flexDirection: "row" }}>
          {week.map((c) => {
            const isSelected = c.key === selected;
            const isToday = c.key === today;
            const hasPlans = (marked[c.key] ?? 0) > 0;
            return (
              <Pressable key={c.key} onPress={() => onSelect(c.key)} style={{ flex: 1, height: 46, alignItems: "center", justifyContent: "center" }}>
                <View
                  style={{
                    width: 36,
                    height: 36,
                    borderRadius: 18,
                    alignItems: "center",
                    justifyContent: "center",
                    backgroundColor: isSelected ? colors.primary : "transparent",
                    borderWidth: isToday && !isSelected ? 1.5 : 0,
                    borderColor: colors.primary,
                  }}
                >
                  <Text
                    style={{
                      color: isSelected ? colors.onPrimary : c.inMonth ? colors.text : `${colors.muted}88`,
                      fontWeight: isSelected || isToday ? "800" : "500",
                    }}
                  >
                    {c.day}
                  </Text>
                </View>
                {hasPlans ? (
                  <View style={{ position: "absolute", bottom: 0, width: 5, height: 5, borderRadius: 3, backgroundColor: colors.primary }} />
                ) : null}
              </Pressable>
            );
          })}
        </View>
      ))}
    </View>
  );
}