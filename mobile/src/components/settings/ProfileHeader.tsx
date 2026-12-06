import React from "react";
import { Text, View } from "react-native";
import { useTheme } from "../../theme/useTheme";

type Props = { name?: string; email?: string };

// first letter of the first two words (works for Amharic too)
function initialsOf(name?: string) {
  const words = (name ?? "").trim().split(/\s+/).filter(Boolean).slice(0, 2);
  return words.map((w) => Array.from(w)[0]?.toUpperCase() ?? "").join("") || "?";
}

export default function ProfileHeader({ name, email }: Props) {
  const { colors } = useTheme();
  const text = colors.onPrimary;

  return (
    <View
      style={{
        backgroundColor: colors.primary,
        borderRadius: 24,
        padding: 20,
        flexDirection: "row",
        alignItems: "center",
        gap: 16,
        overflow: "hidden",
      }}
    >
      {/* soft decorative circles */}
      <View
        style={{
          position: "absolute",
          right: -34,
          top: -34,
          width: 140,
          height: 140,
          borderRadius: 70,
          backgroundColor: `${text}1F`,
        }}
      />
      <View
        style={{
          position: "absolute",
          right: 46,
          bottom: -54,
          width: 104,
          height: 104,
          borderRadius: 52,
          backgroundColor: `${text}14`,
        }}
      />

      <View
        style={{
          width: 64,
          height: 64,
          borderRadius: 32,
          backgroundColor: `${text}30`,
          borderWidth: 2,
          borderColor: `${text}59`,
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <Text style={{ color: text, fontSize: 24, fontWeight: "800" }}>{initialsOf(name)}</Text>
      </View>

      <View style={{ flex: 1 }}>
        <Text style={{ color: text, fontSize: 20, fontWeight: "800" }} numberOfLines={1}>
          {name}
        </Text>
        <Text style={{ color: `${text}CC`, fontSize: 13, marginTop: 2 }} numberOfLines={1}>
          {email}
        </Text>
      </View>
    </View>
  );
}