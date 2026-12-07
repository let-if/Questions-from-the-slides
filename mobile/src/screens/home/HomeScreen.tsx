
// import React, { useCallback } from "react";
// import { Pressable, RefreshControl, ScrollView, Text, View } from "react-native";
// import { Ionicons } from "@expo/vector-icons";
// import { useFocusEffect, useNavigation } from "@react-navigation/native";
// import { useTranslation } from "react-i18next";
// import { useSafeAreaInsets } from "react-native-safe-area-context";
// import Button from "../../components/common/Button";
// import ScheduleItemCard from "../../components/schedule/ScheduleItemCard";
// import { useDocuments } from "../../hooks/useDocuments";
// import { useProgress } from "../../hooks/useProgress";
// import { useScheduleItems } from "../../hooks/useSchedule";
// import { useAuthStore } from "../../store/authStore";
// import { accents } from "../../theme/accents";
// import { typography } from "../../theme/typography";
// import { useTheme } from "../../theme/useTheme";
// import { initialsOf } from "../../utils/initials";
// import { eventDate, formatDateLong, formatTime12, todayKey } from "../../utils/schedule";

// const SHOWN_TODAY = 3;

// export default function HomeScreen() {
//   const { t } = useTranslation();
//   const { colors } = useTheme();
//   const insets = useSafeAreaInsets();
//   const navigation = useNavigation<any>();
//   const user = useAuthStore((s) => s.user);
//   const progress = useProgress();
//   const docs = useDocuments();
//   const schedule = useScheduleItems();

//   // fresh numbers every time the Home tab opens
//   useFocusEffect(
//     useCallback(() => {
//       progress.refetch();
//       docs.refetch();
//       schedule.refetch();
//     }, [progress.refetch, docs.refetch, schedule.refetch]) // eslint-disable-line react-hooks/exhaustive-deps
//   );

//   const firstName = user?.name?.split(" ")[0] ?? "";
//   const stats = progress.data;
//   const last = stats?.history[0];
//   const readyDoc = docs.data?.items.find((d) => d.status === "DONE");
//   const hasDocs = (docs.data?.total ?? 0) > 0;
//   const refreshing = progress.isRefetching || docs.isRefetching || schedule.isRefetching;

//   const today = todayKey();
//   const items = schedule.data?.items ?? [];
//   const todayItems = items.filter((i) => i.date === today);
//   const nextItem = items.find((i) => eventDate(i).getTime() > Date.now() && i.date > today);

//   const openDocument = (documentId: string) =>
//     navigation.navigate("Library", { screen: "DocumentDetail", params: { documentId }, initial: false });
//   const openUpload = () => navigation.navigate("Library", { screen: "Upload", initial: false });
//   const openLibrary = () => navigation.navigate("Library");
//   const openSchedule = (date?: string) => navigation.navigate("Schedule", { date });
//   const addSchedule = () => navigation.navigate("ScheduleEdit", { date: today });

//   const card = { backgroundColor: colors.card, borderColor: colors.border, borderWidth: 1, borderRadius: 20 };
//   const heroText = colors.onPrimary;

//   return (
//     <ScrollView
//       style={{ backgroundColor: colors.background }}
//       contentContainerStyle={{ paddingTop: insets.top + 12, paddingHorizontal: 20, paddingBottom: 40, gap: 22 }}
//       showsVerticalScrollIndicator={false}
//       refreshControl={
//         <RefreshControl
//           refreshing={refreshing}
//           onRefresh={() => {
//             progress.refetch();
//             docs.refetch();
//             schedule.refetch();
//           }}
//           tintColor={colors.primary}
//           progressViewOffset={insets.top}
//         />
//       }
//     >
//       {/* header */}
//       <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
//         <View style={{ flex: 1 }}>
//           <Text style={{ color: colors.muted, fontSize: 13, fontWeight: "600" }}>{formatDateLong(today, t)}</Text>
//           <Text style={[typography.title, { color: colors.text, marginTop: 2 }]} numberOfLines={1}>
//             {t("plan.home.hi", { name: firstName })} 👋
//           </Text>
//         </View>
//         <Pressable
//           onPress={() => navigation.navigate("Settings")}
//           style={{ width: 46, height: 46, borderRadius: 23, backgroundColor: colors.primary, alignItems: "center", justifyContent: "center" }}
//         >
//           <Text style={{ color: colors.onPrimary, fontWeight: "800", fontSize: 16 }}>{initialsOf(user?.name)}</Text>
//         </Pressable>
//       </View>

//       {/* hero: continue studying, or the first upload */}
//       {last || readyDoc || (docs.isSuccess && !hasDocs) ? (
//         <View style={{ backgroundColor: colors.primary, borderRadius: 26, padding: 20, gap: 8, overflow: "hidden" }}>
//           <View style={{ position: "absolute", right: -40, top: -40, width: 150, height: 150, borderRadius: 75, backgroundColor: `${heroText}1A` }} />
//           <View style={{ position: "absolute", right: 50, bottom: -60, width: 110, height: 110, borderRadius: 55, backgroundColor: `${heroText}12` }} />

//           {last || readyDoc ? (
//             <>
//               <Text style={{ color: `${heroText}CC`, fontSize: 13, fontWeight: "700" }}>{t("app.home.continueTitle")}</Text>
//               <Text style={{ color: heroText, fontSize: 22, fontWeight: "800", lineHeight: 28 }} numberOfLines={2}>
//                 {last ? last.documentTitle : readyDoc?.title}
//               </Text>
//               {last ? (
//                 <Text style={{ color: `${heroText}CC`, fontSize: 14 }}>{t("app.home.lastScore", { percent: last.percent })}</Text>
//               ) : null}
//               <Pressable
//                 onPress={() => openDocument(last ? last.documentId : (readyDoc as { id: string }).id)}
//                 style={{ alignSelf: "flex-start", flexDirection: "row", alignItems: "center", gap: 8, backgroundColor: heroText, borderRadius: 14, paddingHorizontal: 18, paddingVertical: 11, marginTop: 10 }}
//               >
//                 <Text style={{ color: colors.primary, fontWeight: "800" }}>{t("app.home.openDocument")}</Text>
//                 <Ionicons name="arrow-forward" size={16} color={colors.primary} />
//               </Pressable>
//             </>
//           ) : (
//             <>
//               <Text style={{ color: heroText, fontSize: 22, fontWeight: "800" }}>{t("app.home.emptyTitle")}</Text>
//               <Text style={{ color: `${heroText}CC`, fontSize: 14, lineHeight: 20 }}>{t("app.home.emptyText")}</Text>
//               <Pressable
//                 onPress={openUpload}
//                 style={{ alignSelf: "flex-start", flexDirection: "row", alignItems: "center", gap: 8, backgroundColor: heroText, borderRadius: 14, paddingHorizontal: 18, paddingVertical: 11, marginTop: 10 }}
//               >
//                 <Ionicons name="cloud-upload" size={18} color={colors.primary} />
//                 <Text style={{ color: colors.primary, fontWeight: "800" }}>{t("home.upload")}</Text>
//               </Pressable>
//             </>
//           )}
//         </View>
//       ) : null}

//       {/* stats */}
//       <Pressable onPress={() => navigation.navigate("Progress")} style={{ flexDirection: "row", gap: 10 }}>
//         <Tile icon="flame" iconColor={stats && stats.streak.current > 0 ? "#F97316" : colors.muted} value={stats ? String(stats.streak.current) : "–"} label={t("app.home.streak")} />
//         <Tile icon="checkbox-outline" iconColor={colors.primary} value={stats ? String(stats.overview.attempts) : "–"} label={t("app.home.quizzes")} />
//         <Tile icon="trending-up" iconColor={colors.success} value={stats ? `${stats.overview.accuracy}%` : "–"} label={t("app.home.accuracy")} />
//       </Pressable>

//       {/* quick actions */}
//       <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
//         <Quick icon="cloud-upload" color={colors.primary} label={t("plan.home.quickUpload")} onPress={openUpload} />
//         <Quick icon="library" color={accents.cards} label={t("plan.home.quickLibrary")} onPress={openLibrary} />
//         <Quick icon="calendar" color={accents.summary} label={t("plan.home.quickSchedule")} onPress={() => openSchedule()} />
//         <Quick icon="stats-chart" color={colors.success} label={t("plan.home.quickProgress")} onPress={() => navigation.navigate("Progress")} />
//       </View>

//       {/* today's schedule */}
//       <View style={{ gap: 12 }}>
//         <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
//           <Text style={[typography.heading, { color: colors.text, flex: 1 }]}>{t("plan.home.todayTitle")}</Text>
//           <Pressable onPress={() => openSchedule()} hitSlop={8}>
//             <Text style={{ color: colors.primary, fontWeight: "700" }}>{t("plan.home.seeAll")}</Text>
//           </Pressable>
//           <Pressable
//             onPress={addSchedule}
//             hitSlop={8}
//             accessibilityLabel={t("plan.home.addSchedule")}
//             style={{ width: 34, height: 34, borderRadius: 17, backgroundColor: colors.primary, alignItems: "center", justifyContent: "center" }}
//           >
//             <Ionicons name="add" size={22} color={colors.onPrimary} />
//           </Pressable>
//         </View>

//         {todayItems.length > 0 ? (
//           <View style={{ gap: 10 }}>
//             {todayItems.slice(0, SHOWN_TODAY).map((item) => (
//               <ScheduleItemCard key={item.id} item={item} compact onPress={() => openSchedule(item.date)} />
//             ))}
//             {todayItems.length > SHOWN_TODAY ? (
//               <Pressable onPress={() => openSchedule(today)}>
//                 <Text style={{ color: colors.muted, textAlign: "center", fontWeight: "600" }}>
//                   {t("plan.home.moreToday", { count: todayItems.length - SHOWN_TODAY })}
//                 </Text>
//               </Pressable>
//             ) : null}
//           </View>
//         ) : (
//           <View style={[card, { alignItems: "center", gap: 8, padding: 22 }]}>
//             <View style={{ width: 64, height: 64, borderRadius: 32, backgroundColor: `${accents.summary}1F`, alignItems: "center", justifyContent: "center" }}>
//               <Ionicons name="calendar-outline" size={30} color={accents.summary} />
//             </View>
//             <Text style={{ color: colors.text, fontWeight: "800", fontSize: 16 }}>{t("plan.home.noPlansTitle")}</Text>
//             <Text style={{ color: colors.muted, textAlign: "center", lineHeight: 20 }}>{t("plan.home.noPlansText")}</Text>
//             {nextItem ? (
//               <Text style={{ color: colors.primary, fontWeight: "700", marginTop: 4 }} numberOfLines={1}>
//                 {t("plan.home.next", { title: nextItem.title })} · {formatDateLong(nextItem.date, t)}, {formatTime12(nextItem.time)}
//               </Text>
//             ) : null}
//             <View style={{ alignSelf: "stretch", marginTop: 8 }}>
//               <Button title={t("plan.home.addSchedule")} onPress={addSchedule} />
//             </View>
//           </View>
//         )}
//       </View>
//     </ScrollView>
//   );
// }

// function Tile({ icon, iconColor, value, label }: { icon: keyof typeof Ionicons.glyphMap; iconColor: string; value: string; label: string }) {
//   const { colors } = useTheme();
//   return (
//     <View style={{ flex: 1, backgroundColor: colors.card, borderColor: colors.border, borderWidth: 1, borderRadius: 16, padding: 12, gap: 4 }}>
//       <Ionicons name={icon} size={22} color={iconColor} />
//       <Text style={{ color: colors.text, fontSize: 22, fontWeight: "800" }}>{value}</Text>
//       <Text style={{ color: colors.muted, fontSize: 11 }} numberOfLines={1}>
//         {label}
//       </Text>
//     </View>
//   );
// }

// function Quick({ icon, color, label, onPress }: { icon: keyof typeof Ionicons.glyphMap; color: string; label: string; onPress: () => void }) {
//   const { colors } = useTheme();
//   return (
//     <Pressable onPress={onPress} style={({ pressed }) => ({ alignItems: "center", gap: 8, width: 72, opacity: pressed ? 0.8 : 1 })}>
//       <View style={{ width: 58, height: 58, borderRadius: 20, backgroundColor: `${color}1F`, alignItems: "center", justifyContent: "center" }}>
//         <Ionicons name={icon} size={26} color={color} />
//       </View>
//       <Text style={{ color: colors.text, fontSize: 12, fontWeight: "600" }} numberOfLines={1}>
//         {label}
//       </Text>
//     </Pressable>
//   );
// }
import React, { useCallback } from "react";
import { Pressable, RefreshControl, ScrollView, Text, View, useWindowDimensions } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect, useNavigation } from "@react-navigation/native";
import { useTranslation } from "react-i18next";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import FeatureCard from "../../components/home/FeatureCard";
import ProgressRing from "../../components/progress/ProgressRing";
import ScheduleItemCard from "../../components/schedule/ScheduleItemCard";
import TaskCard from "../tasks/TaskCard";
import { useGpaScale, useSemesters } from "../../hooks/useGpa";
import { useDocuments } from "../../hooks/useDocuments";
import { useProgress } from "../../hooks/useProgress";
import { useScheduleItems } from "../../hooks/useSchedule";
import { useTasks, useToggleTask } from "../../hooks/useTasks";
import { useAuthStore } from "../../store/authStore";
import { accents } from "../../theme/accents";
import { useTheme } from "../../theme/useTheme";
import { cumulativeStats, fmt } from "../../utils/gpa";
import { initialsOf } from "../../utils/initials";
import { addDays, formatDateLong, todayKey } from "../../utils/schedule";
import { isOverdue } from "../../utils/tasks";

const FLAME = "#F97316";
const PAD = 20;
const GAP = 12;
const SECTION_GAP = 24;

function SectionHeader({ title, action, onAction }: { title: string; action?: string; onAction?: () => void }) {
  const { colors } = useTheme();
  return (
    <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
      <Text style={{ color: colors.text, fontSize: 18, fontWeight: "800" }}>{title}</Text>
      {action ? (
        <Pressable onPress={onAction} hitSlop={8}>
          <Text style={{ color: colors.primary, fontWeight: "700", fontSize: 13 }}>{action}</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

function StatTile({
  icon,
  color,
  value,
  label,
  onPress,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  color: string;
  value: string;
  label: string;
  onPress: () => void;
}) {
  const { colors } = useTheme();
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => ({
        flex: 1,
        padding: 14,
        borderRadius: 20,
        backgroundColor: colors.card,
        borderWidth: 1,
        borderColor: colors.border,
        gap: 8,
        opacity: pressed ? 0.92 : 1,
      })}
    >
      <View style={{ width: 34, height: 34, borderRadius: 11, backgroundColor: `${color}1F`, alignItems: "center", justifyContent: "center" }}>
        <Ionicons name={icon} size={18} color={color} />
      </View>
      <View>
        <Text style={{ color: colors.text, fontSize: 24, fontWeight: "900" }}>{value}</Text>
        <Text style={{ color: colors.muted, fontSize: 11, fontWeight: "600" }} numberOfLines={1}>
          {label}
        </Text>
      </View>
    </Pressable>
  );
}

export default function HomeScreen() {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const navigation = useNavigation<any>();
  const user = useAuthStore((s) => s.user);

  const progress = useProgress();
  const docs = useDocuments();
  const schedule = useScheduleItems();
  const tasksQuery = useTasks();
  const semestersQuery = useSemesters();
  const toggle = useToggleTask();
  const { scale } = useGpaScale();

  // fresh numbers every time the Home tab opens
  useFocusEffect(
    useCallback(() => {
      progress.refetch();
      docs.refetch();
      schedule.refetch();
      tasksQuery.refetch();
      semestersQuery.refetch();
    }, []) // eslint-disable-line react-hooks/exhaustive-deps
  );

  const refreshing = progress.isRefetching || docs.isRefetching || schedule.isRefetching || tasksQuery.isRefetching;
  const refreshAll = () => {
    progress.refetch();
    docs.refetch();
    schedule.refetch();
    tasksQuery.refetch();
    semestersQuery.refetch();
  };

  // ---------- numbers ----------
  const today = todayKey();
  const firstName = user?.name?.split(" ")[0] ?? "";
  const hour = new Date().getHours();
  const greetKey = hour < 12 ? "hub.greetMorning" : hour < 17 ? "hub.greetAfternoon" : "hub.greetEvening";

  const stats = progress.data;
  const last = stats?.history[0];
  const readyDoc = docs.data?.items.find((d) => d.status === "DONE");
  const docTotal = docs.data?.total ?? 0;

  const todayItems = (schedule.data?.items ?? []).filter((i) => i.date === today);

  const pendingTasks = (tasksQuery.data?.items ?? []).filter((x) => !x.completedAt);
  const overdueTasks = pendingTasks.filter(isOverdue);
  const weekTasks = pendingTasks.filter((x) => !isOverdue(x) && x.dueDate <= addDays(today, 7));
  const deadlineList = [...overdueTasks, ...pendingTasks.filter((x) => !isOverdue(x))].slice(0, 3);

  const cgpa = cumulativeStats(semestersQuery.data?.items ?? [], scale).cgpa;

  // ---------- navigation ----------
  const openDocument = (documentId: string) =>
    navigation.navigate("Library", { screen: "DocumentDetail", params: { documentId }, initial: false });
  const openUpload = () => navigation.navigate("Library", { screen: "Upload", initial: false });

  const cardW = (width - PAD * 2 - GAP) / 2;
  const heroText = colors.onPrimary;
  const hasHero = !!(last || readyDoc) || (docs.isSuccess && docTotal === 0);

  return (
    <ScrollView
      style={{ backgroundColor: colors.background }}
      contentContainerStyle={{ paddingTop: insets.top + 12, paddingHorizontal: PAD, paddingBottom: 40, gap: SECTION_GAP }}
      showsVerticalScrollIndicator={false}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refreshAll} tintColor={colors.primary} progressViewOffset={insets.top} />}
    >
      {/* header */}
      <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
        <Pressable
          onPress={() => navigation.navigate("Settings")}
          style={{
            width: 50,
            height: 50,
            borderRadius: 25,
            backgroundColor: colors.primary,
            alignItems: "center",
            justifyContent: "center",
            borderWidth: 3,
            borderColor: `${colors.primary}33`,
          }}
        >
          <Text style={{ color: colors.onPrimary, fontWeight: "900", fontSize: 17 }}>{initialsOf(user?.name)}</Text>
        </Pressable>

        <View style={{ flex: 1 }}>
          <Text style={{ color: colors.muted, fontSize: 12, fontWeight: "600" }} numberOfLines={1}>
            {formatDateLong(today, t)}
          </Text>
          <Text style={{ color: colors.text, fontSize: 20, fontWeight: "900", marginTop: 1 }} numberOfLines={1}>
            {t(greetKey, { name: firstName })}
          </Text>
        </View>

        <Pressable
          onPress={() => navigation.navigate("Progress")}
          style={{ flexDirection: "row", alignItems: "center", gap: 5, paddingHorizontal: 12, paddingVertical: 8, borderRadius: 20, backgroundColor: `${FLAME}1F` }}
        >
          <Ionicons name="flame" size={18} color={stats && stats.streak.current > 0 ? FLAME : colors.muted} />
          <Text style={{ color: stats && stats.streak.current > 0 ? FLAME : colors.muted, fontWeight: "900" }}>{stats ? stats.streak.current : 0}</Text>
        </Pressable>
      </View>

      {/* hero */}
      {hasHero ? (
        <View style={{ backgroundColor: colors.primary, borderRadius: 28, padding: 20, overflow: "hidden" }}>
          <View style={{ position: "absolute", right: -40, top: -40, width: 160, height: 160, borderRadius: 80, backgroundColor: `${heroText}1A` }} />
          <View style={{ position: "absolute", right: 60, bottom: -70, width: 120, height: 120, borderRadius: 60, backgroundColor: `${heroText}12` }} />

          {last || readyDoc ? (
            <View style={{ flexDirection: "row", alignItems: "center", gap: 14 }}>
              <View style={{ flex: 1, gap: 6 }}>
                <Text style={{ color: `${heroText}CC`, fontSize: 12, fontWeight: "800", letterSpacing: 0.5 }}>
                  {t("app.home.continueTitle").toUpperCase()}
                </Text>
                <Text style={{ color: heroText, fontSize: 20, fontWeight: "900", lineHeight: 26 }} numberOfLines={2}>
                  {last ? last.documentTitle : readyDoc?.title}
                </Text>
                <Pressable
                  onPress={() => openDocument(last ? last.documentId : (readyDoc as { id: string }).id)}
                  style={{ alignSelf: "flex-start", flexDirection: "row", alignItems: "center", gap: 8, backgroundColor: heroText, borderRadius: 14, paddingHorizontal: 16, paddingVertical: 10, marginTop: 6 }}
                >
                  <Text style={{ color: colors.primary, fontWeight: "800" }}>{t("app.home.openDocument")}</Text>
                  <Ionicons name="arrow-forward" size={16} color={colors.primary} />
                </Pressable>
              </View>

              {last ? (
                <ProgressRing percent={last.percent} color={heroText} track={`${heroText}33`} size={92} stroke={9}>
                  <Text style={{ color: heroText, fontSize: 20, fontWeight: "900" }}>{last.percent}%</Text>
                </ProgressRing>
              ) : null}
            </View>
          ) : (
            <View style={{ gap: 8 }}>
              <Text style={{ color: heroText, fontSize: 22, fontWeight: "900" }}>{t("app.home.emptyTitle")}</Text>
              <Text style={{ color: `${heroText}CC`, fontSize: 14, lineHeight: 20 }}>{t("app.home.emptyText")}</Text>
              <Pressable
                onPress={openUpload}
                style={{ alignSelf: "flex-start", flexDirection: "row", alignItems: "center", gap: 8, backgroundColor: heroText, borderRadius: 14, paddingHorizontal: 16, paddingVertical: 10, marginTop: 6 }}
              >
                <Ionicons name="cloud-upload" size={18} color={colors.primary} />
                <Text style={{ color: colors.primary, fontWeight: "800" }}>{t("home.upload")}</Text>
              </Pressable>
            </View>
          )}
        </View>
      ) : null}

      {/* live stats */}
      <View style={{ flexDirection: "row", gap: GAP }}>
        <StatTile icon="calendar" color={accents.summary} value={String(todayItems.length)} label={t("hub.statPlans")} onPress={() => navigation.navigate("Schedule")} />
        <StatTile
          icon="alarm"
          color={overdueTasks.length > 0 ? colors.danger : accents.slides}
          value={String(weekTasks.length + overdueTasks.length)}
          label={t("hub.statDeadlines")}
          onPress={() => navigation.navigate("Tasks")}
        />
        <StatTile icon="school" color={accents.cards} value={fmt(cgpa)} label={t("hub.statCgpa")} onPress={() => navigation.navigate("Gpa")} />
      </View>

      {/* tools */}
      <View style={{ gap: 14 }}>
        <SectionHeader title={t("hub.toolsTitle")} />
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: GAP }}>
          <FeatureCard width={cardW} icon="cloud-upload" color={colors.primary} title={t("hub.toolUpload")} subtitle={t("hub.toolUploadSub")} onPress={openUpload} />
          <FeatureCard
            width={cardW}
            icon="library"
            color={accents.cards}
            title={t("hub.toolLibrary")}
            subtitle={t("hub.toolLibrarySub", { count: docTotal })}
            onPress={() => navigation.navigate("Library")}
          />
          <FeatureCard
            width={cardW}
            icon="calendar"
            color={accents.summary}
            title={t("hub.toolSchedule")}
            subtitle={todayItems.length > 0 ? t("hub.toolScheduleSub", { count: todayItems.length }) : t("hub.toolScheduleEmpty")}
            onPress={() => navigation.navigate("Schedule")}
          />
          <FeatureCard
            width={cardW}
            icon="alarm"
            color={accents.slides}
            title={t("hub.toolTasks")}
            subtitle={
              overdueTasks.length > 0
                ? t("hub.toolTasksOverdue", { count: overdueTasks.length })
                : weekTasks.length > 0
                ? t("hub.toolTasksSub", { count: weekTasks.length })
                : t("hub.toolTasksEmpty")
            }
            badge={overdueTasks.length || undefined}
            onPress={() => navigation.navigate("Tasks")}
          />
          <FeatureCard
            width={cardW}
            icon="calculator"
            color="#14B8A6"
            title={t("hub.toolGpa")}
            subtitle={cgpa !== null ? t("hub.toolGpaSub", { value: fmt(cgpa) }) : t("hub.toolGpaEmpty")}
            onPress={() => navigation.navigate("Gpa")}
          />
          <FeatureCard
            width={cardW}
            icon="stats-chart"
            color={colors.success}
            title={t("hub.toolProgress")}
            subtitle={stats && stats.streak.current > 0 ? t("hub.toolProgressSub", { count: stats.streak.current }) : t("hub.toolProgressEmpty")}
            onPress={() => navigation.navigate("Progress")}
          />
        </View>
      </View>

      {/* today's schedule */}
      <View style={{ gap: 14 }}>
        <SectionHeader title={t("plan.home.todayTitle")} action={t("plan.home.seeAll")} onAction={() => navigation.navigate("Schedule")} />
        {todayItems.length > 0 ? (
          <View style={{ gap: 10 }}>
            {todayItems.slice(0, 3).map((item) => (
              <ScheduleItemCard key={item.id} item={item} compact onPress={() => navigation.navigate("Schedule", { date: item.date })} />
            ))}
          </View>
        ) : (
          <Pressable
            onPress={() => navigation.navigate("ScheduleEdit", { date: today })}
            style={({ pressed }) => ({
              flexDirection: "row",
              alignItems: "center",
              gap: 14,
              padding: 16,
              borderRadius: 22,
              backgroundColor: colors.card,
              borderWidth: 1,
              borderColor: colors.border,
              opacity: pressed ? 0.92 : 1,
            })}
          >
            <View style={{ width: 48, height: 48, borderRadius: 16, backgroundColor: `${accents.summary}1F`, alignItems: "center", justifyContent: "center" }}>
              <Ionicons name="calendar-outline" size={24} color={accents.summary} />
            </View>
            <View style={{ flex: 1, gap: 2 }}>
              <Text style={{ color: colors.text, fontWeight: "800" }}>{t("plan.home.noPlansTitle")}</Text>
              <Text style={{ color: colors.muted, fontSize: 12, lineHeight: 17 }} numberOfLines={2}>
                {t("plan.home.noPlansText")}
              </Text>
            </View>
            <Ionicons name="add-circle" size={28} color={colors.primary} />
          </Pressable>
        )}
      </View>

      {/* deadlines */}
      <View style={{ gap: 14 }}>
        <SectionHeader title={t("hub.deadlinesTitle")} action={t("plan.home.seeAll")} onAction={() => navigation.navigate("Tasks")} />
        {deadlineList.length > 0 ? (
          <View style={{ gap: 10 }}>
            {deadlineList.map((task) => (
              <TaskCard
                key={task.id}
                task={task}
                compact
                onPress={() => navigation.navigate("Tasks", { highlightId: task.id })}
                onToggle={() => toggle.mutate({ id: task.id, completed: true })}
              />
            ))}
          </View>
        ) : (
          <Pressable
            onPress={() => navigation.navigate("TaskEdit", {})}
            style={({ pressed }) => ({
              flexDirection: "row",
              alignItems: "center",
              gap: 14,
              padding: 16,
              borderRadius: 22,
              backgroundColor: colors.card,
              borderWidth: 1,
              borderColor: colors.border,
              opacity: pressed ? 0.92 : 1,
            })}
          >
            <View style={{ width: 48, height: 48, borderRadius: 16, backgroundColor: `${accents.slides}1F`, alignItems: "center", justifyContent: "center" }}>
              <Ionicons name="alarm-outline" size={24} color={accents.slides} />
            </View>
            <View style={{ flex: 1, gap: 2 }}>
              <Text style={{ color: colors.text, fontWeight: "800" }}>{t("hub.noDeadlinesTitle")}</Text>
              <Text style={{ color: colors.muted, fontSize: 12, lineHeight: 17 }} numberOfLines={2}>
                {t("hub.noDeadlinesText")}
              </Text>
            </View>
            <Ionicons name="add-circle" size={28} color={colors.primary} />
          </Pressable>
        )}
      </View>
    </ScrollView>
  );
}