import React from "react";
import { Pressable, View } from "react-native";
import { useTheme } from "../../theme/useTheme";

type Props = {
  total: number;
  current: number;
  done?: boolean[];
  onSelect?: (index: number) => void;
  doneColor?: string;
};

// one segment per step (tap to jump); a plain bar when there are too many steps
export default function StepProgress({ total, current, done, onSelect, doneColor }: Props) {
  const { colors } = useTheme();
  const tint = doneColor ?? colors.primary;

  if (total > 24) {
    const pct = total ? Math.min(100, Math.round(((current + 1) / total) * 100)) : 0;
    return (
      <View style={{ height: 6, borderRadius: 3, backgroundColor: colors.border, overflow: "hidden" }}>
        <View style={{ width: `${pct}%`, height: "100%", backgroundColor: colors.primary }} />
      </View>
    );
  }

  return (
    <View style={{ flexDirection: "row", gap: 4 }}>
      {Array.from({ length: total }, (_, i) => {
        const bg = i === current ? colors.primary : done?.[i] ? `${tint}73` : colors.border;
        return (
          <Pressable
            key={i}
            disabled={!onSelect}
            onPress={() => onSelect?.(i)}
            hitSlop={{ top: 10, bottom: 10 }}
            style={{ flex: 1 }}
          >
            <View style={{ height: 6, borderRadius: 3, backgroundColor: bg }} />
          </Pressable>
        );
      })}
    </View>
  );
}