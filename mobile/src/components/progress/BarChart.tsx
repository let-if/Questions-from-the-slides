import React from "react";
import { Text, View } from "react-native";
import { useTheme } from "../../theme/useTheme";

type Item = { label: string; value: number; highlight?: boolean };

export default function BarChart({ data, height = 110 }: { data: Item[]; height?: number }) {
  const { colors } = useTheme();
  const max = Math.max(1, ...data.map((d) => d.value));

  return (
    <View style={{ flexDirection: "row", alignItems: "flex-end", height: height + 50 }}>
      {data.map((d, i) => (
        <View key={i} style={{ flex: 1, alignItems: "center", justifyContent: "flex-end" }}>
          <Text style={{ color: colors.muted, fontSize: 11, marginBottom: 4 }}>{d.value > 0 ? d.value : ""}</Text>
          <View
            style={{
              width: "55%",
              height: d.value > 0 ? Math.max(6, (d.value / max) * height) : 3,
              borderRadius: 6,
              backgroundColor: d.value > 0 ? (d.highlight ? colors.primary : `${colors.primary}99`) : colors.border,
            }}
          />
          <Text
            style={{
              color: d.highlight ? colors.text : colors.muted,
              fontSize: 12,
              marginTop: 6,
              fontWeight: d.highlight ? "700" : "400",
            }}
          >
            {d.label}
          </Text>
        </View>
      ))}
    </View>
  );
}