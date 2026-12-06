import React from "react";
import { Text, View } from "react-native";
import { StatusBar } from "expo-status-bar";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import BrandMark from "../common/BrandMark";
import { useTheme } from "../../theme/useTheme";

type Props = { title: string; subtitle: string; compact?: boolean };

export default function AuthHero({ title, subtitle, compact }: Props) {
  const { colors, isDark } = useTheme();
  const insets = useSafeAreaInsets();
  const text = colors.onPrimary;

  return (
    <View
      style={{
        backgroundColor: colors.primary,
        paddingTop: insets.top + (compact ? 14 : 36),
        paddingBottom: 60,
        paddingHorizontal: 24,
        gap: 16,
        overflow: "hidden",
      }}
    >
      {/* the hero is indigo in light mode and light-indigo in dark mode, so the status bar icons flip */}
      <StatusBar style={isDark ? "dark" : "light"} />

      <View style={{ position: "absolute", right: -50, top: -40, width: 200, height: 200, borderRadius: 100, backgroundColor: `${text}1A` }} />
      <View style={{ position: "absolute", left: -60, bottom: -70, width: 170, height: 170, borderRadius: 85, backgroundColor: `${text}12` }} />

      <BrandMark size={compact ? 56 : 72} />

      <View style={{ gap: 6 }}>
        <Text style={{ color: text, fontSize: compact ? 26 : 30, fontWeight: "900" }}>{title}</Text>
        <Text style={{ color: `${text}CC`, fontSize: 15, lineHeight: 22 }}>{subtitle}</Text>
      </View>
    </View>
  );
}