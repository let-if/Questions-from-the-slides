import React from "react";
import { Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useNetInfo } from "@react-native-community/netinfo";
import { useTranslation } from "react-i18next";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export default function OfflineBanner() {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const { isConnected } = useNetInfo();

  // only "no connection at all" counts. We do not check internet reachability,
  // because a backend on the local network works without internet
  if (isConnected !== false) return null;

  return (
    <View
      pointerEvents="none"
      style={{ position: "absolute", left: 16, right: 16, bottom: insets.bottom + 72, alignItems: "center" }}
    >
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          gap: 8,
          backgroundColor: "#111827",
          paddingHorizontal: 16,
          paddingVertical: 10,
          borderRadius: 24,
        }}
      >
        <Ionicons name="cloud-offline-outline" size={18} color="#FFFFFF" />
        <Text style={{ color: "#FFFFFF", fontWeight: "600" }}>{t("app.offline")}</Text>
      </View>
    </View>
  );
}