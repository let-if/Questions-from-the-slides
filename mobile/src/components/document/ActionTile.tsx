import React from "react";
import { Pressable, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "../../theme/useTheme";

type Props = {
  icon: keyof typeof Ionicons.glyphMap;
  color: string;
  title: string;
  subtitle: string;
  caption?: string;
  onPress: () => void;
};

export default function ActionTile({ icon, color, title, subtitle, caption, onPress }: Props) {
  const { colors } = useTheme();
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => ({
        flex: 1,
        minHeight: 168,
        borderRadius: 22,
        padding: 16,
        gap: 10,
        backgroundColor: `${color}14`,
        borderWidth: 1,
        borderColor: `${color}33`,
        opacity: pressed ? 0.9 : 1,
        transform: [{ scale: pressed ? 0.98 : 1 }],
      })}
    >
      <View style={{ width: 46, height: 46, borderRadius: 15, backgroundColor: color, alignItems: "center", justifyContent: "center" }}>
        <Ionicons name={icon} size={24} color="#FFFFFF" />
      </View>

      <View style={{ gap: 2 }}>
        <Text style={{ color: colors.text, fontSize: 18, fontWeight: "800" }}>{title}</Text>
        <Text style={{ color, fontSize: 13, fontWeight: "700" }}>{subtitle}</Text>
      </View>

      {caption ? (
        <Text style={{ color: colors.muted, fontSize: 12, lineHeight: 17 }} numberOfLines={2}>
          {caption}
        </Text>
      ) : null}

      <View style={{ flex: 1 }} />
      <View style={{ alignSelf: "flex-end", width: 32, height: 32, borderRadius: 16, backgroundColor: `${color}26`, alignItems: "center", justifyContent: "center" }}>
        <Ionicons name="arrow-forward" size={16} color={color} />
      </View>
    </Pressable>
  );
}