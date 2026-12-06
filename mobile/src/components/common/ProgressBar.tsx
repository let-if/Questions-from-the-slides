import React from "react";
import { Text, View } from "react-native";
import { useTheme } from "../../theme/useTheme";

export default function ProgressBar({ percent }: { percent: number }) {
  const { colors } = useTheme();
  return (
    <View>
      <View style={{ height: 8, borderRadius: 4, backgroundColor: colors.border, overflow: "hidden" }}>
        <View style={{ width: `${percent}%`, height: "100%", backgroundColor: colors.primary }} />
      </View>
      <Text style={{ color: colors.muted, marginTop: 6, textAlign: "right", fontSize: 12 }}>{percent}%</Text>
    </View>
  );
}