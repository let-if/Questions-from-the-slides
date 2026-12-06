// import React from "react";
// import { ScrollView, Text, View } from "react-native";
// import { useTranslation } from "react-i18next";
// import type { NativeStackScreenProps } from "@react-navigation/native-stack";
// import Button from "../../components/common/Button";
// import Loader from "../../components/common/Loader";
// import { useAttempt } from "../../hooks/useQuiz";
// import { useTheme } from "../../theme/useTheme";
// import { typography } from "../../theme/typography";
// import type { DocumentStackParamList } from "../../navigation/types";

// type Props = NativeStackScreenProps<DocumentStackParamList, "QuizResult">;

// export default function ResultScreen({ route, navigation }: Props) {
//   const { attemptId, documentId } = route.params;
//   const { t } = useTranslation();
//   const { colors } = useTheme();
//   const { data: attempt, isLoading, isError } = useAttempt(attemptId);

//   if (isLoading) return <Loader />;
//   if (isError || !attempt) {
//     return (
//       <View style={{ flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: colors.background }}>
//         <Text style={{ color: colors.danger }}>{t("quiz.loadError")}</Text>
//         <View style={{ marginTop: 16 }}>
//           <Button title={t("quiz.backToDocument")} variant="outline" onPress={() => navigation.goBack()} />
//         </View>
//       </View>
//     );
//   }

//   const percent = attempt.totalQuestions ? Math.round((attempt.score / attempt.totalQuestions) * 100) : 0;
//   const color = percent >= 80 ? colors.success : percent >= 50 ? colors.primary : colors.danger;
//   const message = percent >= 80 ? t("quiz.great") : percent >= 50 ? t("quiz.good") : t("quiz.keepGoing");

//   return (
//     <ScrollView
//       style={{ backgroundColor: colors.background }}
//       contentContainerStyle={{ padding: 24, alignItems: "center", gap: 20 }}
//     >
//       <Text style={{ color: colors.muted, marginTop: 12 }}>{t("quiz.yourScore")}</Text>

//       <View
//         style={{
//           width: 170,
//           height: 170,
//           borderRadius: 85,
//           borderWidth: 8,
//           borderColor: color,
//           alignItems: "center",
//           justifyContent: "center",
//         }}
//       >
//         <Text style={{ color, fontSize: 44, fontWeight: "800" }}>{percent}%</Text>
//         <Text style={{ color: colors.muted }}>
//           {attempt.score} / {attempt.totalQuestions}
//         </Text>
//       </View>

//       <Text style={[typography.heading, { color: colors.text, textAlign: "center" }]}>{message}</Text>

//       <View style={{ alignSelf: "stretch", gap: 12, marginTop: 12 }}>
//         <Button title={t("quiz.review")} onPress={() => navigation.navigate("ReviewAnswers", { attemptId })} />
//         <Button
//           title={t("quiz.retake")}
//           variant="outline"
//           onPress={() => navigation.replace("Quiz", { quizId: attempt.quizId, documentId })}
//         />
//         <Button title={t("quiz.backToDocument")} variant="outline" onPress={() => navigation.goBack()} />
//       </View>
//     </ScrollView>
//   );
// }
import React, { useEffect, useRef } from "react";
import { Animated, ScrollView, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useTranslation } from "react-i18next";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import Button from "../../components/common/Button";
import Loader from "../../components/common/Loader";
import { useAttempt } from "../../hooks/useQuiz";
import { useTheme } from "../../theme/useTheme";
import type { DocumentStackParamList } from "../../navigation/types";

type Props = NativeStackScreenProps<DocumentStackParamList, "QuizResult">;

function StatTile({ value, label, color }: { value: number; label: string; color: string }) {
  const { colors } = useTheme();
  return (
    <View
      style={{
        flex: 1,
        alignItems: "center",
        gap: 2,
        paddingVertical: 14,
        borderRadius: 18,
        backgroundColor: `${color}14`,
        borderWidth: 1,
        borderColor: `${color}33`,
      }}
    >
      <Text style={{ color, fontSize: 24, fontWeight: "800" }}>{value}</Text>
      <Text style={{ color: colors.muted, fontSize: 12, fontWeight: "600" }}>{label}</Text>
    </View>
  );
}

export default function ResultScreen({ route, navigation }: Props) {
  const { attemptId, documentId } = route.params;
  const { t } = useTranslation();
  const { colors } = useTheme();
  const { data: attempt, isLoading, isError } = useAttempt(attemptId);

  const enter = useRef(new Animated.Value(0)).current;
  const fill = useRef(new Animated.Value(0)).current;

  const percent = attempt && attempt.totalQuestions ? Math.round((attempt.score / attempt.totalQuestions) * 100) : 0;

  useEffect(() => {
    if (!attempt) return;
    Animated.parallel([
      Animated.timing(enter, { toValue: 1, duration: 450, useNativeDriver: true }),
      Animated.timing(fill, { toValue: percent, duration: 900, useNativeDriver: false }),
    ]).start();
  }, [attempt?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  if (isLoading) return <Loader />;
  if (isError || !attempt) {
    return (
      <View style={{ flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: colors.background, padding: 24 }}>
        <Text style={{ color: colors.danger }}>{t("quiz.loadError")}</Text>
        <View style={{ marginTop: 16 }}>
          <Button title={t("quiz.backToDocument")} variant="outline" onPress={() => navigation.goBack()} />
        </View>
      </View>
    );
  }

  const skipped = attempt.review.filter((r) => r.selectedOptionId === null).length;
  const wrong = attempt.totalQuestions - attempt.score - skipped;

  const color = percent >= 80 ? colors.success : percent >= 50 ? colors.primary : colors.danger;
  const message = percent >= 80 ? t("quiz.great") : percent >= 50 ? t("quiz.good") : t("quiz.keepGoing");
  const icon: keyof typeof Ionicons.glyphMap = percent >= 80 ? "trophy" : percent >= 50 ? "thumbs-up" : "book";

  const width = fill.interpolate({ inputRange: [0, 100], outputRange: ["0%", "100%"] });

  return (
    <ScrollView style={{ backgroundColor: colors.background }} contentContainerStyle={{ padding: 20, gap: 18, paddingBottom: 40 }}>
      <Animated.View
        style={{
          opacity: enter,
          transform: [{ scale: enter.interpolate({ inputRange: [0, 1], outputRange: [0.92, 1] }) }],
          alignItems: "center",
          gap: 8,
          padding: 24,
          borderRadius: 30,
          backgroundColor: `${color}14`,
          borderWidth: 1,
          borderColor: `${color}40`,
        }}
      >
        <View style={{ width: 68, height: 68, borderRadius: 34, backgroundColor: color, alignItems: "center", justifyContent: "center" }}>
          <Ionicons name={icon} size={34} color="#FFFFFF" />
        </View>

        <Text style={{ color: colors.muted, fontWeight: "600", marginTop: 6 }}>{t("quiz.yourScore")}</Text>
        <Text style={{ color, fontSize: 68, fontWeight: "900", lineHeight: 76 }}>{percent}%</Text>
        <Text style={{ color: colors.text, fontSize: 16, fontWeight: "700" }}>
          {attempt.score} / {attempt.totalQuestions}
        </Text>

        <View style={{ alignSelf: "stretch", height: 10, borderRadius: 5, backgroundColor: `${color}26`, overflow: "hidden", marginTop: 10 }}>
          <Animated.View style={{ width, height: "100%", borderRadius: 5, backgroundColor: color }} />
        </View>

        <Text style={{ color: colors.text, fontSize: 16, fontWeight: "700", textAlign: "center", marginTop: 8 }}>{message}</Text>
      </Animated.View>

      <View style={{ flexDirection: "row", gap: 10 }}>
        <StatTile value={attempt.score} label={t("app.result.correct")} color={colors.success} />
        <StatTile value={wrong} label={t("app.result.wrong")} color={colors.danger} />
        <StatTile value={skipped} label={t("app.result.skipped")} color={colors.muted} />
      </View>

      <View style={{ gap: 12, marginTop: 4 }}>
        <Button title={t("quiz.review")} onPress={() => navigation.navigate("ReviewAnswers", { attemptId })} />
        <Button
          title={t("quiz.retake")}
          variant="outline"
          onPress={() => navigation.replace("Quiz", { quizId: attempt.quizId, documentId })}
        />
        <Button title={t("quiz.backToDocument")} variant="outline" onPress={() => navigation.goBack()} />
      </View>
    </ScrollView>
  );
}