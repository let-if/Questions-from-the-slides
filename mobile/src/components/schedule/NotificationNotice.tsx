import React from "react";
import { Linking, Pressable, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useTranslation } from "react-i18next";
import { useNotificationPermission } from "../../hooks/useNotificationPermission";
import { useScheduleItems } from "../../hooks/useSchedule";
import { ensurePermission, syncScheduleNotifications } from "../../services/notifications";
import { accents } from "../../theme/accents";
import { useTheme } from "../../theme/useTheme";

// shown only while notifications are not allowed
export default function NotificationNotice() {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const { state, refresh } = useNotificationPermission();
  const { data } = useScheduleItems();

  if (state === null || state === "granted") return null;

  const onPress = async () => {
    if (state === "denied") {
      Linking.openSettings();
      return;
    }
    const result = await ensurePermission();
    await refresh();
    if (result === "granted" && data) syncScheduleNotifications(data.items, t);
  };

  const color = accents.summary;

  return (
    <View
      style={{
        flexDirection: "row",
        alignItems: "center",
        gap: 12,
        padding: 14,
        borderRadius: 18,
        backgroundColor: `${color}14`,
        borderWidth: 1,
        borderColor: `${color}40`,
      }}
    >
      <View style={{ width: 40, height: 40, borderRadius: 13, backgroundColor: `${color}26`, alignItems: "center", justifyContent: "center" }}>
        <Ionicons name="notifications-off" size={20} color={color} />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={{ color: colors.text, fontWeight: "800" }}>{t("plan.schedule.notifOffTitle")}</Text>
        <Text style={{ color: colors.muted, fontSize: 12, lineHeight: 17, marginTop: 2 }}>{t("plan.schedule.notifOffText")}</Text>
      </View>
      <Pressable onPress={onPress} style={{ backgroundColor: color, borderRadius: 12, paddingHorizontal: 12, paddingVertical: 8 }}>
        <Text style={{ color: "#FFFFFF", fontWeight: "800", fontSize: 13 }}>
          {state === "denied" ? t("plan.schedule.notifOpenSettings") : t("plan.schedule.notifTurnOn")}
        </Text>
      </Pressable>
    </View>
  );
}