import React from "react";
import { Text, View } from "react-native";
import { useTranslation } from "react-i18next";
import { useTheme } from "../../theme/useTheme";
import { typography } from "../../theme/typography";

export default function ScreenPlaceholder({ title }: { title: string }) {
  const { colors } = useTheme();
  const { t } = useTranslation();
  return (
    <View style={{ flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: colors.background }}>
      <Text style={[typography.title, { color: colors.text }]}>{title}</Text>
      <Text style={[typography.body, { color: colors.muted, marginTop: 8 }]}>
        {t("common.comingSoon")}
      </Text>
    </View>
  );
}