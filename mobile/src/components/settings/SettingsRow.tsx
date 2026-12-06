import React from "react";
import { Pressable, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "../../theme/useTheme";

type Props = {
  icon: keyof typeof Ionicons.glyphMap;
  iconBg: string;
  label: string;
  value?: string;
  onPress?: () => void;
  destructive?: boolean;
  hideChevron?: boolean;
};

export default function SettingsRow({ icon, iconBg, label, value, onPress, destructive, hideChevron }: Props) {
  const { colors } = useTheme();

  return (
    <Pressable
      onPress={onPress}
      disabled={!onPress}
      accessibilityRole={onPress ? "button" : "text"}
      style={({ pressed }) => ({
        flexDirection: "row",
        alignItems: "center",
        gap: 12,
        paddingHorizontal: 16,
        paddingVertical: 13,
        backgroundColor: pressed ? `${colors.primary}14` : "transparent",
      })}
    >
      <View
        style={{
          width: 32,
          height: 32,
          borderRadius: 9,
          backgroundColor: iconBg,
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <Ionicons name={icon} size={18} color="#FFFFFF" />
      </View>

      <Text style={{ flex: 1, color: destructive ? colors.danger : colors.text, fontSize: 16, fontWeight: "500" }}>
        {label}
      </Text>

      {value ? (
        <Text style={{ color: colors.muted, fontSize: 15, maxWidth: "45%" }} numberOfLines={1}>
          {value}
        </Text>
      ) : null}

      {onPress && !hideChevron ? <Ionicons name="chevron-forward" size={18} color={colors.muted} /> : null}
    </Pressable>
  );
}