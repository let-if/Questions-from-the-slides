import React from "react";
import { Pressable, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useTranslation } from "react-i18next";
import Pill from "../../components/common/Pill";
import { accents } from "../../theme/accents";
import { useTheme } from "../../theme/useTheme";
import type { AcademicTask } from "../../types/task";
import { dueLabel, formatDue } from "../../utils/tasks";

type Props = {
  task: AcademicTask;
  onPress: () => void;
  onToggle: () => void;
  onLongPress?: () => void;
  highlighted?: boolean;
  compact?: boolean;
};

export default function TaskCard({ task, onPress, onToggle, onLongPress, highlighted, compact }: Props) {
  const { t } = useTranslation();
  const { colors } = useTheme();

  const done = !!task.completedAt;
  const isExam = task.type === "EXAM";
  const typeColor = isExam ? accents.slides : accents.cards;
  const info = dueLabel(task, t);
  const tone = info.tone === "danger" ? colors.danger : info.tone === "warn" ? "#F59E0B" : info.tone === "ok" ? colors.success : colors.muted;

  return (
    <Pressable
      onPress={onPress}
      onLongPress={onLongPress}
      style={({ pressed }) => ({
        flexDirection: "row",
        alignItems: "center",
        gap: 12,
        padding: 14,
        borderRadius: 20,
        backgroundColor: highlighted ? `${colors.primary}14` : colors.card,
        borderWidth: highlighted ? 2 : 1,
        borderColor: highlighted ? colors.primary : colors.border,
        opacity: pressed ? 0.92 : done ? 0.7 : 1,
      })}
    >
      <Pressable
        onPress={onToggle}
        hitSlop={10}
        accessibilityRole="checkbox"
        accessibilityState={{ checked: done }}
        style={{
          width: 28,
          height: 28,
          borderRadius: 14,
          borderWidth: done ? 0 : 2,
          borderColor: typeColor,
          backgroundColor: done ? colors.success : "transparent",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        {done ? <Ionicons name="checkmark" size={18} color="#FFFFFF" /> : null}
      </Pressable>

      <View style={{ flex: 1, gap: 5 }}>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
          <Pill label={t(`tasks.type.${task.type}`)} color={typeColor} icon={isExam ? "ribbon" : "document-text"} size="sm" />
          {task.course ? (
            <Text numberOfLines={1} style={{ flex: 1, color: colors.muted, fontSize: 12, fontWeight: "600" }}>
              {task.course}
            </Text>
          ) : null}
        </View>

        <Text
          numberOfLines={compact ? 1 : 2}
          style={{ color: colors.text, fontSize: 16, fontWeight: "700", textDecorationLine: done ? "line-through" : "none" }}
        >
          {task.title}
        </Text>

        <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
          <Ionicons name="calendar-outline" size={13} color={colors.muted} />
          <Text numberOfLines={1} style={{ color: colors.muted, fontSize: 12, flexShrink: 1 }}>
            {formatDue(task, t)}
          </Text>
        </View>
      </View>

      <View style={{ alignItems: "flex-end", gap: 6 }}>
        <Pill label={info.text} color={tone} size="sm" />
        {task.remindBefore.length > 0 && !done ? <Ionicons name="notifications" size={14} color={colors.muted} /> : null}
      </View>
    </Pressable>
  );
}