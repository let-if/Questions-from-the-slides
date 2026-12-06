
// import React from "react";
// import { Pressable, ScrollView, Text, View } from "react-native";
// import { useTranslation } from "react-i18next";
// import Button from "../../components/common/Button";
// import { useLogout } from "../../hooks/useAuth";
// import { useAuthStore } from "../../store/authStore";
// import { useSettingsStore, type ThemeMode } from "../../store/settingsStore";
// import { useTheme } from "../../theme/useTheme";
// import { typography } from "../../theme/typography";

// export default function SettingsScreen() {
//   const { t, i18n } = useTranslation();
//   const { colors } = useTheme();
//   const logout = useLogout();
//   const user = useAuthStore((s) => s.user);
//   const { themeMode, setThemeMode, setLanguage } = useSettingsStore();

//   const card = { backgroundColor: colors.card, borderColor: colors.border, borderWidth: 1, borderRadius: 14, padding: 16 };

//   const modes: { key: ThemeMode; label: string }[] = [
//     { key: "system", label: t("app.settings.themeSystem") },
//     { key: "light", label: t("app.settings.themeLight") },
//     { key: "dark", label: t("app.settings.themeDark") },
//   ];

//   return (
//     <ScrollView style={{ backgroundColor: colors.background }} contentContainerStyle={{ padding: 24, gap: 24 }}>
//       {/* account */}
//       <View style={{ gap: 8 }}>
//         <Text style={[typography.heading, { color: colors.text }]}>{t("app.settings.account")}</Text>
//         <View style={[card, { gap: 4 }]}>
//           <Text style={{ color: colors.text, fontWeight: "600", fontSize: 16 }}>{user?.name}</Text>
//           <Text style={{ color: colors.muted }}>{user?.email}</Text>
//         </View>
//       </View>

//       {/* theme */}
//       <View style={{ gap: 8 }}>
//         <Text style={[typography.heading, { color: colors.text }]}>{t("app.settings.appearance")}</Text>
//         <View style={{ flexDirection: "row", gap: 8 }}>
//           {modes.map((m) => (
//             <Chip key={m.key} label={m.label} active={themeMode === m.key} onPress={() => setThemeMode(m.key)} />
//           ))}
//         </View>
//       </View>

//       {/* language */}
//       <View style={{ gap: 8 }}>
//         <Text style={[typography.heading, { color: colors.text }]}>{t("settings.language")}</Text>
//         <View style={{ flexDirection: "row", gap: 8 }}>
//           <Chip label="English" active={i18n.language === "en"} onPress={() => setLanguage("en")} />
//           <Chip label="አማርኛ" active={i18n.language === "am"} onPress={() => setLanguage("am")} />
//         </View>
//       </View>

//       <Button title={t("settings.logout")} variant="outline" onPress={logout} />
//     </ScrollView>
//   );
// }

// function Chip({ label, active, onPress }: { label: string; active: boolean; onPress: () => void }) {
//   const { colors } = useTheme();
//   return (
//     <Pressable
//       onPress={onPress}
//       style={{
//         flex: 1,
//         alignItems: "center",
//         paddingVertical: 11,
//         borderRadius: 12,
//         borderWidth: 1.5,
//         borderColor: colors.primary,
//         backgroundColor: active ? colors.primary : "transparent",
//       }}
//     >
//       <Text style={{ color: active ? colors.onPrimary : colors.primary, fontWeight: "600" }}>{label}</Text>
//     </Pressable>
//   );
// }
import React, { useCallback, useState } from "react";
import { Alert, ScrollView, Text, View } from "react-native";
import Constants from "expo-constants";
import { useFocusEffect } from "@react-navigation/native";
import { useTranslation } from "react-i18next";
import OptionSheet from "../../components/settings/OptionSheet";
import ProfileHeader from "../../components/settings/ProfileHeader";
import SettingsRow from "../../components/settings/SettingsRow";
import SettingsSection from "../../components/settings/SettingsSection";
import ThemePicker from "../../components/settings/ThemePicker";
import { useQuota } from "../../hooks/useDocuments";
import { useLogout } from "../../hooks/useAuth";
import { useAuthStore } from "../../store/authStore";
import { useSettingsStore, type AppLang } from "../../store/settingsStore";
import { useTheme } from "../../theme/useTheme";

const LANGUAGES = [
  { key: "en", label: "English", sublabel: "English" },
  { key: "am", label: "አማርኛ", sublabel: "Amharic" },
];

export default function SettingsScreen() {
  const { t, i18n } = useTranslation();
  const { colors } = useTheme();
  const logout = useLogout();
  const user = useAuthStore((s) => s.user);
  const { themeMode, setThemeMode, setLanguage } = useSettingsStore();
  const quota = useQuota(true);
  const [langOpen, setLangOpen] = useState(false);

  // keep the "left today" number fresh whenever this tab opens
  useFocusEffect(
    useCallback(() => {
      quota.refetch();
    }, [quota.refetch]) // eslint-disable-line react-hooks/exhaustive-deps
  );

  const currentLang = (i18n.language === "am" ? "am" : "en") as AppLang;
  const currentLangLabel = LANGUAGES.find((l) => l.key === currentLang)?.label ?? "English";
  const version = Constants.expoConfig?.version ?? "1.0.0";

  const confirmLogout = () =>
    Alert.alert(t("app.settings.logoutTitle"), t("app.settings.logoutText"), [
      { text: t("documents.cancel"), style: "cancel" },
      { text: t("settings.logout"), style: "destructive", onPress: () => logout() },
    ]);

  return (
    <>
      <ScrollView
        style={{ backgroundColor: colors.background }}
        contentContainerStyle={{ padding: 20, gap: 24, paddingBottom: 48 }}
        showsVerticalScrollIndicator={false}
      >
        <ProfileHeader name={user?.name} email={user?.email} />

        <SettingsSection title={t("app.settings.appearance")}>
          <ThemePicker
            value={themeMode}
            onChange={setThemeMode}
            labels={{
              system: t("app.settings.themeSystem"),
              light: t("app.settings.themeLight"),
              dark: t("app.settings.themeDark"),
            }}
          />
        </SettingsSection>

        <SettingsSection title={t("app.settings.preferences")}>
          <SettingsRow
            icon="globe-outline"
            iconBg="#0EA5E9"
            label={t("settings.language")}
            value={currentLangLabel}
            onPress={() => setLangOpen(true)}
          />
        </SettingsSection>

        <SettingsSection title={t("app.settings.studySection")}>
          <SettingsRow
            icon="sparkles"
            iconBg="#F59E0B"
            label={t("app.settings.aiQuota")}
            value={
              quota.data
                ? t("app.settings.aiQuotaValue", { remaining: quota.data.remaining, limit: quota.data.limit })
                : "–"
            }
          />
        </SettingsSection>

        <SettingsSection>
          <SettingsRow icon="log-out-outline" iconBg="#EF4444" label={t("settings.logout")} destructive hideChevron onPress={confirmLogout} />
        </SettingsSection>

        <View style={{ alignItems: "center", gap: 2, marginTop: 4 }}>
          <Text style={{ color: colors.muted, fontSize: 13, fontWeight: "600" }}>{t("appName")}</Text>
          <Text style={{ color: colors.muted, fontSize: 12 }}>v{version}</Text>
        </View>
      </ScrollView>

      <OptionSheet
        visible={langOpen}
        title={t("app.settings.chooseLanguage")}
        options={LANGUAGES}
        selected={currentLang}
        onSelect={(key) => setLanguage(key as AppLang)}
        onClose={() => setLangOpen(false)}
      />
    </>
  );
}