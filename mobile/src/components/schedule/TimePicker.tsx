import React from "react";
import { Pressable, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "../../theme/useTheme";
import { formatTime12 } from "../../utils/schedule";

type Props = { value: string; onChange: (value: string) => void };

const pad = (n: number) => String(n).padStart(2, "0");
const PRESETS = ["08:00", "12:00", "14:00", "18:00"];

function Spinner({ text, onUp, onDown }: { text: string; onUp: () => void; onDown: () => void }) {
  const { colors } = useTheme();
  return (
    <View style={{ alignItems: "center", gap: 2 }}>
      <Pressable onPress={onUp} hitSlop={8} style={{ padding: 6 }}>
        <Ionicons name="chevron-up" size={26} color={colors.primary} />
      </Pressable>
      <Text style={{ color: colors.text, fontSize: 44, fontWeight: "800", minWidth: 72, textAlign: "center" }}>{text}</Text>
      <Pressable onPress={onDown} hitSlop={8} style={{ padding: 6 }}>
        <Ionicons name="chevron-down" size={26} color={colors.primary} />
      </Pressable>
    </View>
  );
}

export default function TimePicker({ value, onChange }: Props) {
  const { colors } = useTheme();
  const [h24, m] = value.split(":").map(Number);
  const isPM = h24 >= 12;
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;

  const emit = (hour12: number, minute: number, pm: boolean) =>
    onChange(`${pad((hour12 % 12) + (pm ? 12 : 0))}:${pad(minute)}`);

  return (
    <View style={{ backgroundColor: colors.card, borderRadius: 22, borderWidth: 1, borderColor: colors.border, padding: 16, gap: 14 }}>
      <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 6 }}>
        <Spinner
          text={String(h12)}
          onUp={() => emit((h12 % 12) + 1, m, isPM)}
          onDown={() => emit(h12 === 1 ? 12 : h12 - 1, m, isPM)}
        />
        <Text style={{ color: colors.text, fontSize: 40, fontWeight: "800" }}>:</Text>
        <Spinner
          text={pad(m)}
          onUp={() => emit(h12, (m + 5) % 60, isPM)}
          onDown={() => emit(h12, (m + 55) % 60, isPM)}
        />

        <View style={{ gap: 8, marginLeft: 10 }}>
          {[false, true].map((pm) => {
            const active = isPM === pm;
            return (
              <Pressable
                key={String(pm)}
                onPress={() => emit(h12, m, pm)}
                style={{
                  paddingHorizontal: 14,
                  paddingVertical: 10,
                  borderRadius: 12,
                  backgroundColor: active ? colors.primary : "transparent",
                  borderWidth: 1.5,
                  borderColor: active ? colors.primary : colors.border,
                }}
              >
                <Text style={{ color: active ? colors.onPrimary : colors.muted, fontWeight: "800" }}>{pm ? "PM" : "AM"}</Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      {/* quick times */}
      <View style={{ flexDirection: "row", flexWrap: "wrap", justifyContent: "center", gap: 8 }}>
        {PRESETS.map((p) => {
          const active = p === value;
          return (
            <Pressable
              key={p}
              onPress={() => onChange(p)}
              style={{
                paddingHorizontal: 12,
                paddingVertical: 7,
                borderRadius: 16,
                backgroundColor: active ? `${colors.primary}1F` : `${colors.muted}14`,
                borderWidth: 1,
                borderColor: active ? colors.primary : "transparent",
              }}
            >
              <Text style={{ color: active ? colors.primary : colors.muted, fontWeight: "700", fontSize: 12 }}>{formatTime12(p)}</Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}