// import React, { useCallback } from "react";
// import { Pressable, RefreshControl, ScrollView, Text, View } from "react-native";
// import { Ionicons } from "@expo/vector-icons";
// import { useFocusEffect, useNavigation } from "@react-navigation/native";
// import { useTranslation } from "react-i18next";
// import Button from "../../components/common/Button";
// import EmptyState from "../../components/common/EmptyState";
// import Loader from "../../components/common/Loader";
// import BarChart from "../../components/progress/BarChart";
// import StatCard from "../../components/progress/StatCard";
// import { useProgress } from "../../hooks/useProgress";
// import { useTheme } from "../../theme/useTheme";
// import { typography } from "../../theme/typography";
// import { formatDate } from "../../utils/formatDate";

// export default function ProgressScreen() {
//   const { t } = useTranslation();
//   const { colors } = useTheme();
//   const navigation = useNavigation<any>();
//   const { data, isLoading, isError, refetch, isRefetching } = useProgress();

//   // always show fresh numbers when the user opens this tab
//   useFocusEffect(
//     useCallback(() => {
//       refetch();
//     }, [refetch])
//   );

//   if (isLoading) return <Loader />;
//   if (isError || !data) {
//     return (
//       <View style={{ flex: 1, alignItems: "center", justifyContent: "center", padding: 24, backgroundColor: colors.background }}>
//         <Text style={{ color: colors.danger, marginBottom: 12 }}>{t("progress.loadError")}</Text>
//         <Button title={t("documents.retry")} onPress={() => refetch()} />
//       </View>
//     );
//   }

//   const { overview, streak, week, history, weakTopics } = data;

//   if (overview.attempts === 0 && overview.cardsReviewed === 0) {
//     return (
//       <View style={{ flex: 1, backgroundColor: colors.background }}>
//         <EmptyState title={t("progress.empty")} text={t("progress.emptyText")} icon="stats-chart-outline" />
//       </View>
//     );
//   }

//   const card = { backgroundColor: colors.card, borderColor: colors.border, borderWidth: 1, borderRadius: 14, padding: 16 };
//   const scoreColor = (p: number) => (p >= 80 ? colors.success : p >= 50 ? colors.primary : colors.danger);

//   const chartData = week.map((d, i) => ({
//     label: t(`progress.days.${new Date(`${d.date}T00:00:00Z`).getUTCDay()}`),
//     value: d.attempts + d.cards,
//     highlight: i === week.length - 1,
//   }));

//   return (
//     <ScrollView
//       style={{ backgroundColor: colors.background }}
//       contentContainerStyle={{ padding: 20, gap: 20 }}
//       refreshControl={<RefreshControl refreshing={isRefetching} onRefresh={refetch} tintColor={colors.primary} />}
//     >
//       {/* streak */}
//       <View style={[card, { flexDirection: "row", alignItems: "center", gap: 16 }]}>
//         <Ionicons name="flame" size={48} color={streak.current > 0 ? "#F97316" : colors.muted} />
//         <View style={{ flex: 1 }}>
//           <Text style={{ color: colors.text, fontSize: 22, fontWeight: "800" }}>
//             {t("progress.streak", { count: streak.current })}
//           </Text>
//           <Text style={{ color: colors.muted, fontSize: 12 }}>{t("progress.longest", { count: streak.longest })}</Text>
//           <Text style={{ color: streak.studiedToday ? colors.success : colors.muted, marginTop: 4, fontSize: 13 }}>
//             {streak.studiedToday ? t("progress.doneToday") : t("progress.studyToday")}
//           </Text>
//         </View>
//       </View>

//       {/* numbers */}
//       <View style={{ flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between", rowGap: 12 }}>
//         <StatCard value={String(overview.attempts)} label={t("progress.quizzes")} />
//         <StatCard value={`${overview.accuracy}%`} label={t("progress.accuracy")} />
//         <StatCard value={`${overview.bestPercent}%`} label={t("progress.best")} />
//         <StatCard value={`${overview.cardsKnown}/${overview.cardsTotal}`} label={t("progress.cardsKnown")} />
//       </View>

//       {/* last 7 days */}
//       <View style={[card, { gap: 4 }]}>
//         <Text style={[typography.heading, { color: colors.text }]}>{t("progress.week")}</Text>
//         <Text style={{ color: colors.muted, fontSize: 12, marginBottom: 8 }}>{t("progress.weekHint")}</Text>
//         <BarChart data={chartData} />
//       </View>

//       {/* recent scores */}
//       {history.length > 0 ? (
//         <View style={{ gap: 10 }}>
//           <Text style={[typography.heading, { color: colors.text }]}>{t("progress.recent")}</Text>
//           {history.map((h) => (
//             <Pressable
//               key={h.id}
//               // onPress={() => navigation.navigate("Library", { screen: "ReviewAnswers", params: { attemptId: h.id } })}
//               onPress={() => navigation.navigate("Library", { screen: "ReviewAnswers", params: { attemptId: h.id }, initial: false })}
//               style={[card, { padding: 12, gap: 8 }]}
//             >
//               <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
//                 <Text style={{ color: colors.text, fontWeight: "600", flex: 1, marginRight: 8 }} numberOfLines={1}>
//                   {h.documentTitle}
//                 </Text>
//                 <Text style={{ color: scoreColor(h.percent), fontWeight: "800" }}>{h.percent}%</Text>
//               </View>
//               <View style={{ height: 6, borderRadius: 3, backgroundColor: colors.border, overflow: "hidden" }}>
//                 <View style={{ width: `${h.percent}%`, height: "100%", backgroundColor: scoreColor(h.percent) }} />
//               </View>
//               <Text style={{ color: colors.muted, fontSize: 12 }}>
//                 {h.score}/{h.totalQuestions} · {formatDate(h.createdAt)}
//               </Text>
//             </Pressable>
//           ))}
//         </View>
//       ) : null}

//       {/* weak topics */}
//       {weakTopics.length > 0 ? (
//         <View style={{ gap: 10 }}>
//           <View>
//             <Text style={[typography.heading, { color: colors.text }]}>{t("progress.weak")}</Text>
//             <Text style={{ color: colors.muted, fontSize: 12 }}>{t("progress.weakHint")}</Text>
//           </View>
//           {weakTopics.map((w) => (
//             <Pressable
//               key={w.questionId}
//               onPress={() =>
//                 // navigation.navigate("Library", { screen: "DocumentDetail", params: { documentId: w.documentId } })
//                 navigation.navigate("Library", { screen: "DocumentDetail", params: { documentId: w.documentId }, initial: false })
//               }
//               style={[card, { padding: 12, gap: 6, borderLeftWidth: 4, borderLeftColor: colors.danger }]}
//             >
//               <Text style={{ color: colors.text, fontWeight: "600" }} numberOfLines={3}>
//                 {w.text}
//               </Text>
//               <Text style={{ color: colors.muted, fontSize: 12 }} numberOfLines={1}>
//                 {w.slideNumber ? `${t("documents.slide")} ${w.slideNumber} · ` : ""}
//                 {w.documentTitle}
//               </Text>
//               <Text style={{ color: colors.danger, fontSize: 12, fontWeight: "600" }}>
//                 {t("progress.missed", { wrong: w.wrong, attempts: w.attempts })}
//               </Text>
//             </Pressable>
//           ))}
//         </View>
//       ) : null}
//     </ScrollView>
//   );
// }
import React, { useCallback, useMemo } from "react";
import { Pressable, RefreshControl, ScrollView, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect, useNavigation } from "@react-navigation/native";
import { useTranslation } from "react-i18next";
import Button from "../../components/common/Button";
import EmptyState from "../../components/common/EmptyState";
import Loader from "../../components/common/Loader";
import Pill from "../../components/common/Pill";
import BarChart from "../../components/progress/BarChart";
import ProgressRing from "../../components/progress/ProgressRing";
import ScoreTrend from "../../components/progress/ScoreTrend";
import WeekStrip from "../../components/progress/WeekStrip";
import { useProgress } from "../../hooks/useProgress";
import { useTheme } from "../../theme/useTheme";
import { accents } from "../../theme/accents";
import { formatDate } from "../../utils/formatDate";

const FLAME = "#F97316";

function SectionTitle({
  icon,
  color,
  title,
  hint,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  color: string;
  title: string;
  hint?: string;
}) {
  const { colors } = useTheme();
  return (
    <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
      <View style={{ width: 34, height: 34, borderRadius: 11, backgroundColor: `${color}1F`, alignItems: "center", justifyContent: "center" }}>
        <Ionicons name={icon} size={18} color={color} />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={{ color: colors.text, fontWeight: "800", fontSize: 16 }}>{title}</Text>
        {hint ? <Text style={{ color: colors.muted, fontSize: 12 }}>{hint}</Text> : null}
      </View>
    </View>
  );
}

function Metric({ icon, color, value, label }: { icon: keyof typeof Ionicons.glyphMap; color: string; value: string; label: string }) {
  const { colors } = useTheme();
  return (
    <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
      <View style={{ width: 34, height: 34, borderRadius: 11, backgroundColor: `${color}1F`, alignItems: "center", justifyContent: "center" }}>
        <Ionicons name={icon} size={17} color={color} />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={{ color: colors.text, fontSize: 17, fontWeight: "800" }}>{value}</Text>
        <Text style={{ color: colors.muted, fontSize: 12 }} numberOfLines={1}>
          {label}
        </Text>
      </View>
    </View>
  );
}

export default function ProgressScreen() {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const navigation = useNavigation<any>();
  const { data, isLoading, isError, refetch, isRefetching } = useProgress();

  // always show fresh numbers when the user opens this tab
  useFocusEffect(
    useCallback(() => {
      refetch();
    }, [refetch])
  );

  // oldest to newest, last 10 quizzes
  const trend = useMemo(() => (data ? data.history.slice(0, 10).reverse().map((h) => h.percent) : []), [data]);

  if (isLoading) return <Loader />;
  if (isError || !data) {
    return (
      <View style={{ flex: 1, alignItems: "center", justifyContent: "center", padding: 24, backgroundColor: colors.background }}>
        <Text style={{ color: colors.danger, marginBottom: 12 }}>{t("progress.loadError")}</Text>
        <Button title={t("documents.retry")} onPress={() => refetch()} />
      </View>
    );
  }

  const { overview, streak, week, history, weakTopics } = data;

  if (overview.attempts === 0 && overview.cardsReviewed === 0) {
    return (
      <ScrollView style={{ backgroundColor: colors.background }} contentContainerStyle={{ flexGrow: 1, justifyContent: "center", padding: 20 }}>
        <EmptyState title={t("progress.empty")} text={t("progress.emptyText")} icon="stats-chart-outline">
          <Button title={t("plan.home.quickLibrary")} onPress={() => navigation.navigate("Library")} />
        </EmptyState>
      </ScrollView>
    );
  }

  const card = { backgroundColor: colors.card, borderColor: colors.border, borderWidth: 1, borderRadius: 22, padding: 16 };
  const heroText = colors.onPrimary;
  const scoreColor = (p: number) => (p >= 80 ? colors.success : p >= 50 ? colors.primary : colors.danger);

  const activeDays = week.filter((d) => d.attempts + d.cards > 0).length;
  const cardsPct = overview.cardsTotal ? Math.round((overview.cardsKnown / overview.cardsTotal) * 100) : 0;
  const latest = trend[trend.length - 1];
  const delta = trend.length >= 2 ? latest - trend[trend.length - 2] : null;

  const chartData = week.map((d, i) => ({
    label: t(`progress.days.${new Date(`${d.date}T00:00:00Z`).getUTCDay()}`),
    value: d.attempts + d.cards,
    highlight: i === week.length - 1,
  }));

  return (
    <ScrollView
      style={{ backgroundColor: colors.background }}
      contentContainerStyle={{ padding: 20, gap: 18, paddingBottom: 40 }}
      showsVerticalScrollIndicator={false}
      refreshControl={<RefreshControl refreshing={isRefetching} onRefresh={refetch} tintColor={colors.primary} />}
    >
      {/* streak hero */}
      <View style={{ backgroundColor: colors.primary, borderRadius: 28, padding: 20, gap: 18, overflow: "hidden" }}>
        <View style={{ position: "absolute", right: -40, top: -40, width: 160, height: 160, borderRadius: 80, backgroundColor: `${heroText}1A` }} />
        <View style={{ position: "absolute", left: -50, bottom: -60, width: 150, height: 150, borderRadius: 75, backgroundColor: `${heroText}12` }} />

        <View style={{ flexDirection: "row", alignItems: "center", gap: 14 }}>
          <View style={{ width: 64, height: 64, borderRadius: 32, backgroundColor: `${heroText}26`, alignItems: "center", justifyContent: "center" }}>
            <Ionicons name="flame" size={36} color={streak.current > 0 ? FLAME : `${heroText}99`} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={{ color: heroText, fontSize: 26, fontWeight: "900" }}>{t("progress.streak", { count: streak.current })}</Text>
            <Text style={{ color: `${heroText}CC`, fontSize: 13 }}>{t("progress.longest", { count: streak.longest })}</Text>
          </View>
        </View>

        <WeekStrip week={week} textColor={heroText} activeColor={FLAME} />

        <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
          <Ionicons name={streak.studiedToday ? "checkmark-circle" : "time-outline"} size={18} color={heroText} />
          <Text style={{ color: heroText, fontWeight: "600", flex: 1, fontSize: 13 }}>
            {streak.studiedToday ? t("progress.doneToday") : t("progress.studyToday")}
          </Text>
          <Text style={{ color: `${heroText}CC`, fontSize: 12, fontWeight: "700" }}>{t("prog.activeDays", { count: activeDays })}</Text>
        </View>
      </View>

      {/* overall */}
      <View style={[card, { gap: 14 }]}>
        <SectionTitle icon="analytics" color={colors.primary} title={t("prog.overall")} />
        <View style={{ flexDirection: "row", alignItems: "center", gap: 18 }}>
          <ProgressRing percent={overview.accuracy} color={scoreColor(overview.accuracy)} track={`${colors.muted}26`}>
            <Text style={{ color: colors.text, fontSize: 30, fontWeight: "900" }}>{overview.accuracy}%</Text>
            <Text style={{ color: colors.muted, fontSize: 11, fontWeight: "700" }}>{t("progress.accuracy")}</Text>
          </ProgressRing>

          <View style={{ flex: 1, gap: 14 }}>
            <Metric icon="checkbox" color={colors.primary} value={String(overview.attempts)} label={t("progress.quizzes")} />
            <Metric icon="trophy" color={accents.summary} value={`${overview.bestPercent}%`} label={t("progress.best")} />
            <Metric icon="document-text" color={accents.cards} value={`${overview.documentsStudied}/${overview.documentsTotal}`} label={t("prog.docsStudied")} />
          </View>
        </View>
      </View>

      {/* score trend */}
      <View style={[card, { gap: 14 }]}>
        <SectionTitle
          icon="trending-up"
          color={colors.success}
          title={t("prog.trend")}
          hint={trend.length >= 2 ? t("prog.trendHint", { count: trend.length }) : undefined}
        />
        {trend.length >= 2 ? (
          <>
            <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
              <Text style={{ color: scoreColor(latest), fontSize: 34, fontWeight: "900" }}>{latest}%</Text>
              <Text style={{ color: colors.muted, fontSize: 12, fontWeight: "600" }}>{t("prog.latest")}</Text>
              <View style={{ flex: 1 }} />
              {delta !== null ? (
                <Pill
                  size="sm"
                  label={delta > 0 ? t("prog.up", { n: delta }) : delta < 0 ? t("prog.down", { n: Math.abs(delta) }) : t("prog.same")}
                  icon={delta > 0 ? "arrow-up" : delta < 0 ? "arrow-down" : "remove"}
                  color={delta > 0 ? colors.success : delta < 0 ? colors.danger : colors.muted}
                />
              ) : null}
            </View>
            <ScoreTrend values={trend} color={colors.primary} grid={colors.border} dotFill={colors.card} />
          </>
        ) : (
          <Text style={{ color: colors.muted, lineHeight: 20 }}>{t("prog.trendNeedMore")}</Text>
        )}
      </View>

      {/* flashcards */}
      {overview.cardsTotal > 0 ? (
        <View style={[card, { gap: 12 }]}>
          <SectionTitle icon="albums" color={accents.cards} title={t("prog.flashcards")} hint={t("prog.reviewed", { count: overview.cardsReviewed })} />
          <View style={{ flexDirection: "row", alignItems: "flex-end", justifyContent: "space-between" }}>
            <Text style={{ color: colors.text, fontSize: 15 }}>
              {t("prog.cardsMastered", { known: overview.cardsKnown, total: overview.cardsTotal })}
            </Text>
            <Text style={{ color: accents.cards, fontSize: 22, fontWeight: "900" }}>{cardsPct}%</Text>
          </View>
          <View style={{ height: 10, borderRadius: 5, backgroundColor: `${accents.cards}26`, overflow: "hidden" }}>
            <View style={{ width: `${cardsPct}%`, height: "100%", borderRadius: 5, backgroundColor: accents.cards }} />
          </View>
        </View>
      ) : null}

      {/* last 7 days */}
      <View style={[card, { gap: 4 }]}>
        <SectionTitle icon="bar-chart" color={accents.quiz} title={t("progress.week")} hint={t("progress.weekHint")} />
        <View style={{ marginTop: 8 }}>
          <BarChart data={chartData} />
        </View>
      </View>

      {/* recent scores */}
      {history.length > 0 ? (
        <View style={{ gap: 10 }}>
          <SectionTitle icon="time" color={accents.slides} title={t("progress.recent")} />
          {history.map((h) => {
            const c = scoreColor(h.percent);
            return (
              <Pressable
                key={h.id}
                onPress={() => navigation.navigate("Library", { screen: "ReviewAnswers", params: { attemptId: h.id }, initial: false })}
                style={({ pressed }) => [card, { flexDirection: "row", alignItems: "center", gap: 12, padding: 12, opacity: pressed ? 0.9 : 1 }]}
              >
                <View style={{ width: 54, height: 54, borderRadius: 27, backgroundColor: `${c}1F`, alignItems: "center", justifyContent: "center" }}>
                  <Text style={{ color: c, fontWeight: "900", fontSize: 16 }}>{h.percent}%</Text>
                </View>
                <View style={{ flex: 1, gap: 4 }}>
                  <Text style={{ color: colors.text, fontWeight: "700" }} numberOfLines={1}>
                    {h.documentTitle}
                  </Text>
                  <View style={{ height: 6, borderRadius: 3, backgroundColor: `${c}26`, overflow: "hidden" }}>
                    <View style={{ width: `${h.percent}%`, height: "100%", backgroundColor: c }} />
                  </View>
                  <Text style={{ color: colors.muted, fontSize: 12 }}>
                    {h.score}/{h.totalQuestions} · {formatDate(h.createdAt)}
                  </Text>
                </View>
                <Ionicons name="chevron-forward" size={18} color={colors.muted} />
              </Pressable>
            );
          })}
        </View>
      ) : null}

      {/* weak topics */}
      {weakTopics.length > 0 ? (
        <View style={{ gap: 10 }}>
          <SectionTitle icon="flag" color={colors.danger} title={t("progress.weak")} hint={t("progress.weakHint")} />
          {weakTopics.map((w) => (
            <Pressable
              key={w.questionId}
              onPress={() => navigation.navigate("Library", { screen: "DocumentDetail", params: { documentId: w.documentId }, initial: false })}
              style={({ pressed }) => [card, { padding: 14, gap: 8, borderLeftWidth: 4, borderLeftColor: colors.danger, opacity: pressed ? 0.9 : 1 }]}
            >
              <Text style={{ color: colors.text, fontWeight: "700", lineHeight: 21 }} numberOfLines={3}>
                {w.text}
              </Text>
              <Text style={{ color: colors.muted, fontSize: 12 }} numberOfLines={1}>
                {w.slideNumber ? `${t("documents.slide")} ${w.slideNumber} · ` : ""}
                {w.documentTitle}
              </Text>
              <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
                <View style={{ flex: 1, height: 6, borderRadius: 3, backgroundColor: `${colors.danger}26`, overflow: "hidden" }}>
                  <View style={{ width: `${w.accuracy}%`, height: "100%", backgroundColor: colors.success }} />
                </View>
                <Text style={{ color: colors.danger, fontSize: 12, fontWeight: "700" }}>
                  {t("progress.missed", { wrong: w.wrong, attempts: w.attempts })}
                </Text>
              </View>
            </Pressable>
          ))}
        </View>
      ) : null}
    </ScrollView>
  );
}