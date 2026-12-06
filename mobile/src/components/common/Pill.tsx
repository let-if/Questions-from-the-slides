import React from "react";
import { Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";

type Props = {
  label: string;
  color: string;
  icon?: keyof typeof Ionicons.glyphMap;
  dot?: boolean;
  size?: "sm" | "md";
};

export default function Pill({ label, color, icon, dot, size = "md" }: Props) {
  const small = size === "sm";
  return (
    <View
      style={{
        flexDirection: "row",
        alignItems: "center",
        alignSelf: "flex-start",
        gap: 5,
        backgroundColor: `${color}1F`,
        borderRadius: 20,
        paddingHorizontal: small ? 8 : 10,
        paddingVertical: small ? 3 : 5,
      }}
    >
      {dot ? <View style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: color }} /> : null}
      {icon ? <Ionicons name={icon} size={small ? 12 : 14} color={color} /> : null}
      <Text style={{ color, fontSize: small ? 11 : 12, fontWeight: "700" }}>{label}</Text>
    </View>
  );
}