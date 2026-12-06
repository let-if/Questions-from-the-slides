import React from "react";
import { Text, View } from "react-native";
import { useTheme } from "../../theme/useTheme";

type Props = { value: string; label: string };

export default function StatCard({ value, label }: Props) {
  const { colors } = useTheme();
  return (
    <View
      style={{
        width: "48%",
        backgroundColor: colors.card,
        borderColor: colors.border,
        borderWidth: 1,
        borderRadius: 14,
        padding: 14,
      }}
    >
      <Text style={{ color: colors.primary, fontSize: 26, fontWeight: "800" }}>{value}</Text>
      <Text style={{ color: colors.muted, fontSize: 12, marginTop: 2 }}>{label}</Text>
    </View>
  );
}