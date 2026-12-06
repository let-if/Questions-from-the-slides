// // import React from "react";
// // import { StyleSheet, Text, View } from "react-native";
// // import { useNavigation } from "@react-navigation/native";
// // import { useQuery } from "@tanstack/react-query";
// // import { useTranslation } from "react-i18next";
// // import Button from "../../components/common/Button";
// // import { api } from "../../api/client";
// // import { useAuthStore } from "../../store/authStore";
// // import { useTheme } from "../../theme/useTheme";
// // import { typography } from "../../theme/typography";

// // export default function HomeScreen() {
// //   const { t } = useTranslation();
// //   const { colors } = useTheme();
// //   const navigation = useNavigation<any>(); // typed properly later
// //   const user = useAuthStore((s) => s.user);

// //   const health = useQuery({
// //     queryKey: ["health"],
// //     queryFn: async () => (await api.get("/health")).data,
// //     retry: false,
// //   });

// //   return (
// //     <View style={[styles.container, { backgroundColor: colors.background }]}>
// //       <Text style={[typography.title, { color: colors.text }]}>
// //         {t("home.welcome")}, {user?.name} 👋
// //       </Text>

// //       <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
// //         <Text style={{ color: health.isSuccess ? colors.success : colors.danger, fontWeight: "600" }}>
// //           {health.isLoading ? t("common.loading") : health.isSuccess ? `● ${t("home.backendOk")}` : `● ${t("home.backendOff")}`}
// //         </Text>
// //       </View>

// //       <Button title={t("home.upload")} onPress={() => navigation.navigate("Library", { screen: "Upload" })} />
// //     </View>
// //   );
// // }

// // const styles = StyleSheet.create({
// //   container: { flex: 1, padding: 24, gap: 16 },
// //   card: { borderWidth: 1, borderRadius: 12, padding: 16 },
// // });
// import React, { useCallback } from "react";
// import { Pressable, RefreshControl, ScrollView, Text, View } from "react-native";
// import { Ionicons } from "@expo/vector-icons";
// import { useFocusEffect, useNavigation } from "@react-navigation/native";
// import { useTranslation } from "react-i18next";
// import Button from "../../components/common/Button";
// import { useDocuments } from "../../hooks/useDocuments";
// import { useProgress } from "../../hooks/useProgress";
// import { useAuthStore } from "../../store/authStore";
// import { useTheme } from "../../theme/useTheme";
// import { typography } from "../../theme/typography";

// export default function HomeScreen() {
//   const { t } = useTranslation();
//   const { colors } = useTheme();
//   const navigation = useNavigation<any>();
//   const user = useAuthStore((s) => s.user);
//   const progress = useProgress();
//   const docs = useDocuments();

//   // fresh numbers every time the Home tab opens
//   useFocusEffect(
//     useCallback(() => {
//       progress.refetch();
//       docs.refetch();
//     }, [progress.refetch, docs.refetch]) // eslint-disable-line react-hooks/exhaustive-deps
//   );

//   const firstName = user?.name?.split(" ")[0] ?? "";
//   const stats = progress.data;
//   const last = stats?.history[0];
//   const readyDoc = docs.data?.items.find((d) => d.status === "DONE");
//   const hasDocs = (docs.data?.total ?? 0) > 0;
//   const refreshing = progress.isRefetching || docs.isRefetching;

//   const openDocument = (documentId: string) =>
//     navigation.navigate("Library", { screen: "DocumentDetail", params: { documentId }, initial: false });
//   const openUpload = () => navigation.navigate("Library", { screen: "Upload", initial: false });

//   const card = { backgroundColor: colors.card, borderColor: colors.border, borderWidth: 1, borderRadius: 16, padding: 16 };

//   return (
//     <ScrollView
//       style={{ backgroundColor: colors.background }}
//       contentContainerStyle={{ padding: 24, gap: 20 }}
//       refreshControl={
//         <RefreshControl
//           refreshing={refreshing}
//           onRefresh={() => {
//             progress.refetch();
//             docs.refetch();
//           }}
//           tintColor={colors.primary}
//         />
//       }
//     >
//       <Text style={[typography.title, { color: colors.text }]}>
//         {t("home.welcome")}, {firstName} 👋
//       </Text>

//       {/* stats: tap to open Progress */}
//       <Pressable onPress={() => navigation.navigate("Progress")} style={{ flexDirection: "row", gap: 10 }}>
//         <Tile
//           icon="flame"
//           iconColor={stats && stats.streak.current > 0 ? "#F97316" : colors.muted}
//           value={stats ? String(stats.streak.current) : "–"}
//           label={t("app.home.streak")}
//         />
//         <Tile icon="checkbox-outline" iconColor={colors.primary} value={stats ? String(stats.overview.attempts) : "–"} label={t("app.home.quizzes")} />
//         <Tile icon="trending-up" iconColor={colors.success} value={stats ? `${stats.overview.accuracy}%` : "–"} label={t("app.home.accuracy")} />
//       </Pressable>

//       {progress.isError && !stats ? (
//         <View style={{ gap: 8 }}>
//           <Text style={{ color: colors.danger }}>{t("progress.loadError")}</Text>
//           <Button title={t("documents.retry")} variant="outline" onPress={() => progress.refetch()} />
//         </View>
//       ) : null}

//       {/* continue studying */}
//       {last || readyDoc ? (
//         <View style={[card, { gap: 10 }]}>
//           <Text style={{ color: colors.muted, fontSize: 13 }}>{t("app.home.continueTitle")}</Text>
//           <Text style={[typography.heading, { color: colors.text }]} numberOfLines={2}>
//             {last ? last.documentTitle : readyDoc?.title}
//           </Text>
//           {last ? (
//             <Text style={{ color: colors.muted }}>{t("app.home.lastScore", { percent: last.percent })}</Text>
//           ) : null}
//           <Button
//             title={t("app.home.openDocument")}
//             onPress={() => openDocument(last ? last.documentId : (readyDoc as { id: string }).id)}
//           />
//         </View>
//       ) : docs.isSuccess && !hasDocs ? (
//         <View style={[card, { alignItems: "center", gap: 10, paddingVertical: 28 }]}>
//           <Ionicons name="cloud-upload-outline" size={52} color={colors.primary} />
//           <Text style={[typography.heading, { color: colors.text, textAlign: "center" }]}>{t("app.home.emptyTitle")}</Text>
//           <Text style={{ color: colors.muted, textAlign: "center" }}>{t("app.home.emptyText")}</Text>
//           <View style={{ alignSelf: "stretch", marginTop: 8 }}>
//             <Button title={t("home.upload")} onPress={openUpload} />
//           </View>
//         </View>
//       ) : null}

//       {hasDocs ? <Button title={t("home.upload")} variant="outline" onPress={openUpload} /> : null}
//     </ScrollView>
//   );
// }

// function Tile({
//   icon,
//   iconColor,
//   value,
//   label,
// }: {
//   icon: keyof typeof Ionicons.glyphMap;
//   iconColor: string;
//   value: string;
//   label: string;
// }) {
//   const { colors } = useTheme();
//   return (
//     <View
//       style={{
//         flex: 1,
//         backgroundColor: colors.card,
//         borderColor: colors.border,
//         borderWidth: 1,
//         borderRadius: 14,
//         padding: 12,
//         gap: 4,
//       }}
//     >
//       <Ionicons name={icon} size={22} color={iconColor} />
//       <Text style={{ color: colors.text, fontSize: 22, fontWeight: "800" }}>{value}</Text>
//       <Text style={{ color: colors.muted, fontSize: 11 }} numberOfLines={1}>
//         {label}
//       </Text>
//     </View>
//   );
// }
import React, { useCallback } from "react";
import { Pressable, RefreshControl, ScrollView, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect, useNavigation } from "@react-navigation/native";
import { useTranslation } from "react-i18next";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Button from "../../components/common/Button";
import ScheduleItemCard from "../../components/schedule/ScheduleItemCard";
import { useDocuments } from "../../hooks/useDocuments";
import { useProgress } from "../../hooks/useProgress";
import { useScheduleItems } from "../../hooks/useSchedule";
import { useAuthStore } from "../../store/authStore";
import { accents } from "../../theme/accents";
import { typography } from "../../theme/typography";
import { useTheme } from "../../theme/useTheme";
import { initialsOf } from "../../utils/initials";
import { eventDate, formatDateLong, formatTime12, todayKey } from "../../utils/schedule";

const SHOWN_TODAY = 3;

export default function HomeScreen() {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<any>();
  const user = useAuthStore((s) => s.user);
  const progress = useProgress();
  const docs = useDocuments();
  const schedule = useScheduleItems();

  // fresh numbers every time the Home tab opens
  useFocusEffect(
    useCallback(() => {
      progress.refetch();
      docs.refetch();
      schedule.refetch();
    }, [progress.refetch, docs.refetch, schedule.refetch]) // eslint-disable-line react-hooks/exhaustive-deps
  );

  const firstName = user?.name?.split(" ")[0] ?? "";
  const stats = progress.data;
  const last = stats?.history[0];
  const readyDoc = docs.data?.items.find((d) => d.status === "DONE");
  const hasDocs = (docs.data?.total ?? 0) > 0;
  const refreshing = progress.isRefetching || docs.isRefetching || schedule.isRefetching;

  const today = todayKey();
  const items = schedule.data?.items ?? [];
  const todayItems = items.filter((i) => i.date === today);
  const nextItem = items.find((i) => eventDate(i).getTime() > Date.now() && i.date > today);

  const openDocument = (documentId: string) =>
    navigation.navigate("Library", { screen: "DocumentDetail", params: { documentId }, initial: false });
  const openUpload = () => navigation.navigate("Library", { screen: "Upload", initial: false });
  const openLibrary = () => navigation.navigate("Library");
  const openSchedule = (date?: string) => navigation.navigate("Schedule", { date });
  const addSchedule = () => navigation.navigate("ScheduleEdit", { date: today });

  const card = { backgroundColor: colors.card, borderColor: colors.border, borderWidth: 1, borderRadius: 20 };
  const heroText = colors.onPrimary;

  return (
    <ScrollView
      style={{ backgroundColor: colors.background }}
      contentContainerStyle={{ paddingTop: insets.top + 12, paddingHorizontal: 20, paddingBottom: 40, gap: 22 }}
      showsVerticalScrollIndicator={false}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={() => {
            progress.refetch();
            docs.refetch();
            schedule.refetch();
          }}
          tintColor={colors.primary}
          progressViewOffset={insets.top}
        />
      }
    >
      {/* header */}
      <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
        <View style={{ flex: 1 }}>
          <Text style={{ color: colors.muted, fontSize: 13, fontWeight: "600" }}>{formatDateLong(today, t)}</Text>
          <Text style={[typography.title, { color: colors.text, marginTop: 2 }]} numberOfLines={1}>
            {t("plan.home.hi", { name: firstName })} 👋
          </Text>
        </View>
        <Pressable
          onPress={() => navigation.navigate("Settings")}
          style={{ width: 46, height: 46, borderRadius: 23, backgroundColor: colors.primary, alignItems: "center", justifyContent: "center" }}
        >
          <Text style={{ color: colors.onPrimary, fontWeight: "800", fontSize: 16 }}>{initialsOf(user?.name)}</Text>
        </Pressable>
      </View>

      {/* hero: continue studying, or the first upload */}
      {last || readyDoc || (docs.isSuccess && !hasDocs) ? (
        <View style={{ backgroundColor: colors.primary, borderRadius: 26, padding: 20, gap: 8, overflow: "hidden" }}>
          <View style={{ position: "absolute", right: -40, top: -40, width: 150, height: 150, borderRadius: 75, backgroundColor: `${heroText}1A` }} />
          <View style={{ position: "absolute", right: 50, bottom: -60, width: 110, height: 110, borderRadius: 55, backgroundColor: `${heroText}12` }} />

          {last || readyDoc ? (
            <>
              <Text style={{ color: `${heroText}CC`, fontSize: 13, fontWeight: "700" }}>{t("app.home.continueTitle")}</Text>
              <Text style={{ color: heroText, fontSize: 22, fontWeight: "800", lineHeight: 28 }} numberOfLines={2}>
                {last ? last.documentTitle : readyDoc?.title}
              </Text>
              {last ? (
                <Text style={{ color: `${heroText}CC`, fontSize: 14 }}>{t("app.home.lastScore", { percent: last.percent })}</Text>
              ) : null}
              <Pressable
                onPress={() => openDocument(last ? last.documentId : (readyDoc as { id: string }).id)}
                style={{ alignSelf: "flex-start", flexDirection: "row", alignItems: "center", gap: 8, backgroundColor: heroText, borderRadius: 14, paddingHorizontal: 18, paddingVertical: 11, marginTop: 10 }}
              >
                <Text style={{ color: colors.primary, fontWeight: "800" }}>{t("app.home.openDocument")}</Text>
                <Ionicons name="arrow-forward" size={16} color={colors.primary} />
              </Pressable>
            </>
          ) : (
            <>
              <Text style={{ color: heroText, fontSize: 22, fontWeight: "800" }}>{t("app.home.emptyTitle")}</Text>
              <Text style={{ color: `${heroText}CC`, fontSize: 14, lineHeight: 20 }}>{t("app.home.emptyText")}</Text>
              <Pressable
                onPress={openUpload}
                style={{ alignSelf: "flex-start", flexDirection: "row", alignItems: "center", gap: 8, backgroundColor: heroText, borderRadius: 14, paddingHorizontal: 18, paddingVertical: 11, marginTop: 10 }}
              >
                <Ionicons name="cloud-upload" size={18} color={colors.primary} />
                <Text style={{ color: colors.primary, fontWeight: "800" }}>{t("home.upload")}</Text>
              </Pressable>
            </>
          )}
        </View>
      ) : null}

      {/* stats */}
      <Pressable onPress={() => navigation.navigate("Progress")} style={{ flexDirection: "row", gap: 10 }}>
        <Tile icon="flame" iconColor={stats && stats.streak.current > 0 ? "#F97316" : colors.muted} value={stats ? String(stats.streak.current) : "–"} label={t("app.home.streak")} />
        <Tile icon="checkbox-outline" iconColor={colors.primary} value={stats ? String(stats.overview.attempts) : "–"} label={t("app.home.quizzes")} />
        <Tile icon="trending-up" iconColor={colors.success} value={stats ? `${stats.overview.accuracy}%` : "–"} label={t("app.home.accuracy")} />
      </Pressable>

      {/* quick actions */}
      <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
        <Quick icon="cloud-upload" color={colors.primary} label={t("plan.home.quickUpload")} onPress={openUpload} />
        <Quick icon="library" color={accents.cards} label={t("plan.home.quickLibrary")} onPress={openLibrary} />
        <Quick icon="calendar" color={accents.summary} label={t("plan.home.quickSchedule")} onPress={() => openSchedule()} />
        <Quick icon="stats-chart" color={colors.success} label={t("plan.home.quickProgress")} onPress={() => navigation.navigate("Progress")} />
      </View>

      {/* today's schedule */}
      <View style={{ gap: 12 }}>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
          <Text style={[typography.heading, { color: colors.text, flex: 1 }]}>{t("plan.home.todayTitle")}</Text>
          <Pressable onPress={() => openSchedule()} hitSlop={8}>
            <Text style={{ color: colors.primary, fontWeight: "700" }}>{t("plan.home.seeAll")}</Text>
          </Pressable>
          <Pressable
            onPress={addSchedule}
            hitSlop={8}
            accessibilityLabel={t("plan.home.addSchedule")}
            style={{ width: 34, height: 34, borderRadius: 17, backgroundColor: colors.primary, alignItems: "center", justifyContent: "center" }}
          >
            <Ionicons name="add" size={22} color={colors.onPrimary} />
          </Pressable>
        </View>

        {todayItems.length > 0 ? (
          <View style={{ gap: 10 }}>
            {todayItems.slice(0, SHOWN_TODAY).map((item) => (
              <ScheduleItemCard key={item.id} item={item} compact onPress={() => openSchedule(item.date)} />
            ))}
            {todayItems.length > SHOWN_TODAY ? (
              <Pressable onPress={() => openSchedule(today)}>
                <Text style={{ color: colors.muted, textAlign: "center", fontWeight: "600" }}>
                  {t("plan.home.moreToday", { count: todayItems.length - SHOWN_TODAY })}
                </Text>
              </Pressable>
            ) : null}
          </View>
        ) : (
          <View style={[card, { alignItems: "center", gap: 8, padding: 22 }]}>
            <View style={{ width: 64, height: 64, borderRadius: 32, backgroundColor: `${accents.summary}1F`, alignItems: "center", justifyContent: "center" }}>
              <Ionicons name="calendar-outline" size={30} color={accents.summary} />
            </View>
            <Text style={{ color: colors.text, fontWeight: "800", fontSize: 16 }}>{t("plan.home.noPlansTitle")}</Text>
            <Text style={{ color: colors.muted, textAlign: "center", lineHeight: 20 }}>{t("plan.home.noPlansText")}</Text>
            {nextItem ? (
              <Text style={{ color: colors.primary, fontWeight: "700", marginTop: 4 }} numberOfLines={1}>
                {t("plan.home.next", { title: nextItem.title })} · {formatDateLong(nextItem.date, t)}, {formatTime12(nextItem.time)}
              </Text>
            ) : null}
            <View style={{ alignSelf: "stretch", marginTop: 8 }}>
              <Button title={t("plan.home.addSchedule")} onPress={addSchedule} />
            </View>
          </View>
        )}
      </View>
    </ScrollView>
  );
}

function Tile({ icon, iconColor, value, label }: { icon: keyof typeof Ionicons.glyphMap; iconColor: string; value: string; label: string }) {
  const { colors } = useTheme();
  return (
    <View style={{ flex: 1, backgroundColor: colors.card, borderColor: colors.border, borderWidth: 1, borderRadius: 16, padding: 12, gap: 4 }}>
      <Ionicons name={icon} size={22} color={iconColor} />
      <Text style={{ color: colors.text, fontSize: 22, fontWeight: "800" }}>{value}</Text>
      <Text style={{ color: colors.muted, fontSize: 11 }} numberOfLines={1}>
        {label}
      </Text>
    </View>
  );
}

function Quick({ icon, color, label, onPress }: { icon: keyof typeof Ionicons.glyphMap; color: string; label: string; onPress: () => void }) {
  const { colors } = useTheme();
  return (
    <Pressable onPress={onPress} style={({ pressed }) => ({ alignItems: "center", gap: 8, width: 72, opacity: pressed ? 0.8 : 1 })}>
      <View style={{ width: 58, height: 58, borderRadius: 20, backgroundColor: `${color}1F`, alignItems: "center", justifyContent: "center" }}>
        <Ionicons name={icon} size={26} color={color} />
      </View>
      <Text style={{ color: colors.text, fontSize: 12, fontWeight: "600" }} numberOfLines={1}>
        {label}
      </Text>
    </Pressable>
  );
}