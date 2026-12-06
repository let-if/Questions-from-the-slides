import React from "react";
import { Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "../../theme/useTheme";
import { typography } from "../../theme/typography";

type Props = { title: string; text?: string; icon?: keyof typeof Ionicons.glyphMap };

export default function EmptyState({ title, text, icon = "document-outline" }: Props) {
  const { colors } = useTheme();
  return (
    <View style={{ alignItems: "center", padding: 32, marginTop: 60 }}>
      <Ionicons name={icon} size={56} color={colors.muted} />
      <Text style={[typography.heading, { color: colors.text, marginTop: 12 }]}>{title}</Text>
      {text ? <Text style={{ color: colors.muted, marginTop: 6, textAlign: "center" }}>{text}</Text> : null}
    </View>
  );
}