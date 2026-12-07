import React from "react";
import { Pressable, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "../../theme/useTheme";

type Props = {
  width: number;
  icon: keyof typeof Ionicons.glyphMap;
  color: string;
  title: string;
  subtitle: string;
  badge?: number;
  onPress: () => void;
};

export default function FeatureCard({ width, icon, color, title, subtitle, badge, onPress }: Props) {
  const { colors } = useTheme();

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => ({
        width,
        height: 148,
        borderRadius: 24,
        padding: 16,
        backgroundColor: colors.card,
        borderWidth: 1,
        borderColor: colors.border,
        justifyContent: "space-between",
        opacity: pressed ? 0.92 : 1,
        transform: [{ scale: pressed ? 0.98 : 1 }],
        shadowColor: color,
        shadowOpacity: 0.14,
        shadowRadius: 14,
        shadowOffset: { width: 0, height: 6 },
        elevation: 3,
      })}
    >
      <View style={{ flexDirection: "row", alignItems: "flex-start", justifyContent: "space-between" }}>
        <View
          style={{
            width: 48,
            height: 48,
            borderRadius: 16,
            backgroundColor: color,
            alignItems: "center",
            justifyContent: "center",
            shadowColor: color,
            shadowOpacity: 0.45,
            shadowRadius: 10,
            shadowOffset: { width: 0, height: 4 },
            elevation: 5,
          }}
        >
          <Ionicons name={icon} size={24} color="#FFFFFF" />
        </View>

        {badge ? (
          <View style={{ minWidth: 24, height: 24, borderRadius: 12, paddingHorizontal: 7, backgroundColor: colors.danger, alignItems: "center", justifyContent: "center" }}>
            <Text style={{ color: "#FFFFFF", fontSize: 12, fontWeight: "900" }}>{badge}</Text>
          </View>
        ) : (
          <View style={{ width: 30, height: 30, borderRadius: 15, backgroundColor: `${color}1A`, alignItems: "center", justifyContent: "center" }}>
            <Ionicons name="arrow-forward" size={16} color={color} />
          </View>
        )}
      </View>

      <View style={{ gap: 3 }}>
        <Text style={{ color: colors.text, fontSize: 16, fontWeight: "800" }} numberOfLines={1}>
          {title}
        </Text>
        <Text style={{ color: colors.muted, fontSize: 12, lineHeight: 16 }} numberOfLines={2}>
          {subtitle}
        </Text>
      </View>
    </Pressable>
  );
}