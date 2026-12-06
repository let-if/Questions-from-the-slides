// import React, { useState } from "react";
// import { Pressable, ScrollView, Text, View } from "react-native";
// import { useTranslation } from "react-i18next";
// import type { NativeStackScreenProps } from "@react-navigation/native-stack";
// import Loader from "../../components/common/Loader";
// import OptionItem from "../../components/quiz/OptionItem";
// import { useAttempt } from "../../hooks/useQuiz";
// import { useTheme } from "../../theme/useTheme";
// import type { DocumentStackParamList } from "../../navigation/types";

// type Props = NativeStackScreenProps<DocumentStackParamList, "ReviewAnswers">;

// const LETTERS = ["A", "B", "C", "D", "E", "F"];

// export default function ReviewAnswersScreen({ route }: Props) {
//   const { attemptId } = route.params;
//   const { t } = useTranslation();
//   const { colors } = useTheme();
//   const { data: attempt, isLoading, isError } = useAttempt(attemptId);
//   const [filter, setFilter] = useState<"all" | "wrong">("all");

//   if (isLoading) return <Loader />;
//   if (isError || !attempt) {
//     return (
//       <View style={{ flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: colors.background }}>
//         <Text style={{ color: colors.danger }}>{t("quiz.loadError")}</Text>
//       </View>
//     );
//   }

//   const items = attempt.review
//     .map((r, i) => ({ r, number: i + 1 }))
//     .filter(({ r }) => (filter === "wrong" ? !r.isCorrect : true));

//   return (
//     <ScrollView style={{ backgroundColor: colors.background }} contentContainerStyle={{ padding: 20, gap: 20 }}>
//       <View style={{ flexDirection: "row", gap: 8 }}>
//         {(["all", "wrong"] as const).map((f) => (
//           <Pressable
//             key={f}
//             onPress={() => setFilter(f)}
//             style={{
//               borderWidth: 1.5,
//               borderColor: colors.primary,
//               backgroundColor: filter === f ? colors.primary : "transparent",
//               borderRadius: 20,
//               paddingHorizontal: 14,
//               paddingVertical: 7,
//             }}
//           >
//             <Text style={{ color: filter === f ? colors.onPrimary : colors.primary, fontWeight: "600" }}>
//               {f === "all" ? t("quiz.all") : t("quiz.wrongOnly")}
//             </Text>
//           </Pressable>
//         ))}
//       </View>

//       {items.length === 0 ? (
//         <Text style={{ color: colors.success, textAlign: "center", marginTop: 24, fontWeight: "600" }}>
//           {t("quiz.noWrong")}
//         </Text>
//       ) : null}

//       {items.map(({ r, number }) => (
//         <View
//           key={r.questionId}
//           style={{
//             backgroundColor: colors.card,
//             borderColor: colors.border,
//             borderWidth: 1,
//             borderRadius: 14,
//             padding: 14,
//             gap: 12,
//           }}
//         >
//           <Text style={{ color: colors.muted, fontSize: 12 }}>
//             {number}/{attempt.review.length}
//             {r.slideNumber ? ` · ${t("quiz.fromSlide", { n: r.slideNumber })}` : ""}
//           </Text>
//           <Text style={{ color: colors.text, fontSize: 16, fontWeight: "600", lineHeight: 23 }}>{r.text}</Text>

//           <View style={{ gap: 8 }}>
//             {r.options.map((o, i) => {
//               const isSelected = o.id === r.selectedOptionId;
//               const status = o.isCorrect ? "correct" : isSelected ? "wrong" : "default";
//               const tag = isSelected
//                 ? t("quiz.yourAnswer")
//                 : o.isCorrect && !r.isCorrect
//                 ? t("quiz.correctAnswer")
//                 : undefined;
//               return <OptionItem key={o.id} letter={LETTERS[i] ?? "•"} text={o.text} status={status} tag={tag} />;
//             })}
//           </View>

//           {r.selectedOptionId === null ? (
//             <Text style={{ color: colors.danger, fontWeight: "600" }}>{t("quiz.notAnswered")}</Text>
//           ) : null}

//           {r.explanation ? (
//             <View style={{ borderTopWidth: 1, borderTopColor: colors.border, paddingTop: 10 }}>
//               <Text style={{ color: colors.primary, fontWeight: "600", marginBottom: 4 }}>{t("quiz.explanation")}</Text>
//               <Text style={{ color: colors.text, lineHeight: 21 }}>{r.explanation}</Text>
//             </View>
//           ) : null}
//         </View>
//       ))}
//     </ScrollView>
//   );
// }
import React, { useState } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useTranslation } from "react-i18next";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import Loader from "../../components/common/Loader";
import Pill from "../../components/common/Pill";
import OptionItem from "../../components/quiz/OptionItem";
import { useAttempt } from "../../hooks/useQuiz";
import { useTheme } from "../../theme/useTheme";
import { accents } from "../../theme/accents";
import type { DocumentStackParamList } from "../../navigation/types";

type Props = NativeStackScreenProps<DocumentStackParamList, "ReviewAnswers">;

const LETTERS = ["A", "B", "C", "D", "E", "F"];

export default function ReviewAnswersScreen({ route }: Props) {
  const { attemptId } = route.params;
  const { t } = useTranslation();
  const { colors } = useTheme();
  const { data: attempt, isLoading, isError } = useAttempt(attemptId);
  const [filter, setFilter] = useState<"all" | "wrong">("all");

  if (isLoading) return <Loader />;
  if (isError || !attempt) {
    return (
      <View style={{ flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: colors.background }}>
        <Text style={{ color: colors.danger }}>{t("quiz.loadError")}</Text>
      </View>
    );
  }

  const wrongCount = attempt.review.filter((r) => !r.isCorrect).length;
  const items = attempt.review
    .map((r, i) => ({ r, number: i + 1 }))
    .filter(({ r }) => (filter === "wrong" ? !r.isCorrect : true));

  const chips = [
    { key: "all" as const, label: `${t("quiz.all")} (${attempt.review.length})` },
    { key: "wrong" as const, label: `${t("quiz.wrongOnly")} (${wrongCount})` },
  ];

  return (
    <ScrollView style={{ backgroundColor: colors.background }} contentContainerStyle={{ padding: 20, gap: 18, paddingBottom: 40 }}>
      <View style={{ flexDirection: "row", gap: 8 }}>
        {chips.map((c) => {
          const active = filter === c.key;
          return (
            <Pressable
              key={c.key}
              onPress={() => setFilter(c.key)}
              style={{
                paddingHorizontal: 14,
                paddingVertical: 8,
                borderRadius: 20,
                backgroundColor: active ? colors.primary : colors.card,
                borderWidth: 1,
                borderColor: active ? colors.primary : colors.border,
              }}
            >
              <Text style={{ color: active ? colors.onPrimary : colors.text, fontWeight: "600", fontSize: 13 }}>{c.label}</Text>
            </Pressable>
          );
        })}
      </View>

      {items.length === 0 ? (
        <View style={{ alignItems: "center", gap: 10, paddingTop: 40 }}>
          <Ionicons name="checkmark-circle" size={64} color={colors.success} />
          <Text style={{ color: colors.success, fontWeight: "700", textAlign: "center" }}>{t("quiz.noWrong")}</Text>
        </View>
      ) : null}

      {items.map(({ r, number }) => {
        const skipped = r.selectedOptionId === null;
        const statusColor = r.isCorrect ? colors.success : skipped ? colors.muted : colors.danger;
        const statusLabel = r.isCorrect ? t("app.review.correct") : skipped ? t("app.review.skipped") : t("app.review.incorrect");

        return (
          <View
            key={r.questionId}
            style={{
              backgroundColor: colors.card,
              borderColor: colors.border,
              borderWidth: 1,
              borderRadius: 22,
              padding: 16,
              gap: 14,
            }}
          >
            <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
              <View style={{ width: 28, height: 28, borderRadius: 14, backgroundColor: `${statusColor}26`, alignItems: "center", justifyContent: "center" }}>
                <Text style={{ color: statusColor, fontWeight: "800", fontSize: 13 }}>{number}</Text>
              </View>
              <Pill
                label={statusLabel}
                color={statusColor}
                icon={r.isCorrect ? "checkmark-circle" : skipped ? "remove-circle" : "close-circle"}
                size="sm"
              />
              <View style={{ flex: 1 }} />
              {r.slideNumber ? <Pill label={t("quiz.fromSlide", { n: r.slideNumber })} icon="layers" color={accents.slides} size="sm" /> : null}
            </View>

            <Text style={{ color: colors.text, fontSize: 17, fontWeight: "700", lineHeight: 25 }}>{r.text}</Text>

            <View style={{ gap: 8 }}>
              {r.options.map((o, i) => {
                const isSelected = o.id === r.selectedOptionId;
                const status = o.isCorrect ? "correct" : isSelected ? "wrong" : "default";
                const tag = isSelected
                  ? t("quiz.yourAnswer")
                  : o.isCorrect && !r.isCorrect
                  ? t("quiz.correctAnswer")
                  : undefined;
                return <OptionItem key={o.id} letter={LETTERS[i] ?? "•"} text={o.text} status={status} tag={tag} />;
              })}
            </View>

            {r.explanation ? (
              <View style={{ backgroundColor: `${accents.summary}14`, borderRadius: 16, padding: 14, gap: 6, borderWidth: 1, borderColor: `${accents.summary}33` }}>
                <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
                  <Ionicons name="bulb" size={16} color={accents.summary} />
                  <Text style={{ color: accents.summary, fontWeight: "800", fontSize: 13 }}>{t("quiz.explanation")}</Text>
                </View>
                <Text style={{ color: colors.text, lineHeight: 22 }}>{r.explanation}</Text>
              </View>
            ) : null}
          </View>
        );
      })}
    </ScrollView>
  );
}