import React from "react";
import { Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useTranslation } from "react-i18next";
import type { WeekDay } from "../../types/progress";

type Props = { week: WeekDay[]; textColor: string; activeColor: string };

// the last 7 days: a filled check circle on every day you studied
export default function WeekStrip({ week, textColor, activeColor }: Props) {
  const { t } = useTranslation();

  return (
    <View style={{ flexDirection: "row" }}>
      {week.map((d, i) => {
        const active = d.attempts + d.cards > 0;
        const isToday = i === week.length - 1;
        const dow = new Date(`${d.date}T00:00:00Z`).getUTCDay();

        return (
          <View key={d.date} style={{ flex: 1, alignItems: "center", gap: 6 }}>
            <Text style={{ color: isToday ? textColor : `${textColor}B3`, fontSize: 11, fontWeight: isToday ? "800" : "600" }}>
              {t(`progress.days.${dow}`)}
            </Text>
            <View
              style={{
                width: 34,
                height: 34,
                borderRadius: 17,
                alignItems: "center",
                justifyContent: "center",
                backgroundColor: active ? activeColor : "transparent",
                borderWidth: active ? 0 : isToday ? 2 : 1.5,
                borderColor: isToday ? textColor : `${textColor}55`,
              }}
            >
              {active ? <Ionicons name="checkmark" size={18} color="#FFFFFF" /> : null}
            </View>
          </View>
        );
      })}
    </View>
  );
}