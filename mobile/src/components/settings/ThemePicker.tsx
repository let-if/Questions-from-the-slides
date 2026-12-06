import React from "react";
import { Pressable, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "../../theme/useTheme";
import type { ThemeMode } from "../../store/settingsStore";

const LIGHT = { bg: "#F7F8FC", card: "#FFFFFF", bar: "#E5E7EB", accent: "#4F46E5" };
const DARK = { bg: "#0F172A", card: "#1E293B", bar: "#334155", accent: "#818CF8" };

// a tiny preview of the app in one theme
function Mock({ c }: { c: typeof LIGHT }) {
  return (
    <View style={{ flex: 1, backgroundColor: c.bg, padding: 8, gap: 6 }}>
      <View style={{ height: 7, width: "55%", borderRadius: 4, backgroundColor: c.bar }} />
      <View style={{ height: 22, borderRadius: 6, backgroundColor: c.card }} />
      <View style={{ height: 7, width: "38%", borderRadius: 4, backgroundColor: c.accent }} />
    </View>
  );
}

type Props = {
  value: ThemeMode;
  onChange: (mode: ThemeMode) => void;
  labels: Record<ThemeMode, string>;
};

const MODES: ThemeMode[] = ["system", "light", "dark"];

export default function ThemePicker({ value, onChange, labels }: Props) {
  const { colors } = useTheme();

  return (
    <View style={{ flexDirection: "row", gap: 12, padding: 16 }}>
      {MODES.map((mode) => {
        const active = value === mode;
        return (
          <Pressable
            key={mode}
            onPress={() => onChange(mode)}
            accessibilityRole="button"
            accessibilityState={{ selected: active }}
            style={{ flex: 1, alignItems: "center", gap: 8 }}
          >
            <View
              style={{
                width: "100%",
                height: 88,
                borderRadius: 14,
                overflow: "hidden",
                borderWidth: 2,
                borderColor: active ? colors.primary : colors.border,
              }}
            >
              {mode === "system" ? (
                <View style={{ flex: 1, flexDirection: "row" }}>
                  <Mock c={LIGHT} />
                  <Mock c={DARK} />
                </View>
              ) : (
                <Mock c={mode === "dark" ? DARK : LIGHT} />
              )}

              {active ? (
                <View
                  style={{
                    position: "absolute",
                    top: 6,
                    right: 6,
                    width: 20,
                    height: 20,
                    borderRadius: 10,
                    backgroundColor: colors.primary,
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <Ionicons name="checkmark" size={14} color={colors.onPrimary} />
                </View>
              ) : null}
            </View>

            <Text style={{ color: active ? colors.primary : colors.muted, fontSize: 13, fontWeight: active ? "700" : "500" }}>
              {labels[mode]}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}