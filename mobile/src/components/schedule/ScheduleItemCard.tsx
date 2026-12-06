import React from "react";
import { Pressable, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useTranslation } from "react-i18next";
import { useTheme } from "../../theme/useTheme";
import type { ScheduleItem } from "../../types/schedule";
import { eventDate, formatTime12 } from "../../utils/schedule";

type Props = {
  item: ScheduleItem;
  onPress: () => void;
  onLongPress?: () => void;
  highlighted?: boolean;
  compact?: boolean;
};

export default function ScheduleItemCard({ item, onPress, onLongPress, highlighted, compact }: Props) {
  const { t } = useTranslation();
  const { colors } = useTheme();

  const past = eventDate(item).getTime() < Date.now();
  const [clock, suffix] = formatTime12(item.time).split(" ");
  const accent = past ? colors.muted : colors.primary;

  return (
    <Pressable
      onPress={onPress}
      onLongPress={onLongPress}
      style={({ pressed }) => ({
        flexDirection: "row",
        alignItems: "center",
        gap: 12,
        padding: 14,
        borderRadius: 18,
        backgroundColor: highlighted ? `${colors.primary}14` : colors.card,
        borderWidth: highlighted ? 2 : 1,
        borderColor: highlighted ? colors.primary : colors.border,
        opacity: pressed ? 0.92 : past ? 0.7 : 1,
      })}
    >
      <View style={{ width: 58, alignItems: "center" }}>
        <Text style={{ color: accent, fontSize: 18, fontWeight: "800" }}>{clock}</Text>
        <Text style={{ color: colors.muted, fontSize: 11, fontWeight: "700" }}>{suffix}</Text>
      </View>

      <View style={{ width: 3, alignSelf: "stretch", borderRadius: 2, backgroundColor: accent }} />

      <View style={{ flex: 1, gap: 4 }}>
        <Text style={{ color: colors.text, fontSize: 16, fontWeight: "700" }} numberOfLines={compact ? 1 : 2}>
          {item.title}
        </Text>
        {item.note && !compact ? (
          <Text style={{ color: colors.muted, fontSize: 13, lineHeight: 18 }} numberOfLines={2}>
            {item.note}
          </Text>
        ) : null}
        <View style={{ flexDirection: "row", alignItems: "center", gap: 5 }}>
          <Ionicons name="notifications-outline" size={13} color={colors.muted} />
          <Text style={{ color: colors.muted, fontSize: 12 }}>{t(`plan.remind.${item.remindBefore}`)}</Text>
        </View>
      </View>

      {past ? (
        <Ionicons name="checkmark-circle" size={22} color={colors.success} />
      ) : (
        <Ionicons name="chevron-forward" size={18} color={colors.muted} />
      )}
    </Pressable>
  );
}