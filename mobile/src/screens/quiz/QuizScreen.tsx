// import React, { useState } from "react";
// import { Alert, ScrollView, Text, View } from "react-native";
// import { useTranslation } from "react-i18next";
// import type { NativeStackScreenProps } from "@react-navigation/native-stack";
// import Button from "../../components/common/Button";
// import Loader from "../../components/common/Loader";
// import ProgressBar from "../../components/common/ProgressBar";
// import OptionItem from "../../components/quiz/OptionItem";
// import { useQuiz, useSubmitAttempt } from "../../hooks/useQuiz";
// import { useTheme } from "../../theme/useTheme";
// import { typography } from "../../theme/typography";
// import { getErrorMessage } from "../../utils/getErrorMessage";
// import type { DocumentStackParamList } from "../../navigation/types";

// type Props = NativeStackScreenProps<DocumentStackParamList, "Quiz">;

// const LETTERS = ["A", "B", "C", "D", "E", "F"];

// export default function QuizScreen({ route, navigation }: Props) {
//   const { quizId, documentId } = route.params;
//   const { t } = useTranslation();
//   const { colors } = useTheme();

//   const { data: quiz, isLoading, isError } = useQuiz(quizId);
//   const submit = useSubmitAttempt();

//   const [index, setIndex] = useState(0);
//   const [answers, setAnswers] = useState<Record<string, string>>({});

//   if (isLoading) return <Loader />;
//   if (isError || !quiz || quiz.questions.length === 0) {
//     return (
//       <View style={{ flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: colors.background }}>
//         <Text style={{ color: colors.danger }}>{t("quiz.loadError")}</Text>
//       </View>
//     );
//   }

//   const total = quiz.questions.length;
//   const question = quiz.questions[index];
//   const isLast = index === total - 1;
//   const unanswered = total - Object.keys(answers).length;

//   const select = (optionId: string) =>
//     setAnswers((prev) => {
//       const next = { ...prev };
//       if (next[question.id] === optionId) delete next[question.id]; // tap again to clear
//       else next[question.id] = optionId;
//       return next;
//     });

//   const send = () =>
//     submit.mutate(
//       {
//         quizId,
//         answers: quiz.questions.map((q) => ({ questionId: q.id, optionId: answers[q.id] ?? null })),
//       },
//       {
//         onSuccess: (attempt) =>
//           navigation.replace("QuizResult", { attemptId: attempt.id, documentId }),
//       }
//     );

//   const onSubmit = () => {
//     if (unanswered === 0) return send();
//     Alert.alert(t("quiz.unansweredTitle"), t("quiz.unansweredText", { count: unanswered }), [
//       { text: t("documents.cancel"), style: "cancel" },
//       { text: t("quiz.submitAnyway"), onPress: send },
//     ]);
//   };

//   return (
//     <View style={{ flex: 1, backgroundColor: colors.background }}>
//       <ScrollView contentContainerStyle={{ padding: 20, gap: 16 }}>
//         <View>
//           <Text style={{ color: colors.muted, marginBottom: 8 }}>
//             {t("quiz.questionOf", { current: index + 1, total })}
//           </Text>
//           <ProgressBar percent={Math.round(((index + 1) / total) * 100)} />
//         </View>

//         {question.slideNumber ? (
//           <Text style={{ color: colors.primary, fontWeight: "600" }}>
//             {t("quiz.fromSlide", { n: question.slideNumber })}
//           </Text>
//         ) : null}

//         <Text style={[typography.heading, { color: colors.text, lineHeight: 26 }]}>{question.text}</Text>

//         <View style={{ gap: 10 }}>
//           {question.options.map((opt, i) => (
//             <OptionItem
//               key={opt.id}
//               letter={LETTERS[i] ?? "•"}
//               text={opt.text}
//               status={answers[question.id] === opt.id ? "selected" : "default"}
//               onPress={() => select(opt.id)}
//             />
//           ))}
//         </View>

//         {submit.isError ? <Text style={{ color: colors.danger }}>{getErrorMessage(submit.error)}</Text> : null}
//       </ScrollView>

//       <View
//         style={{
//           flexDirection: "row",
//           gap: 12,
//           padding: 16,
//           borderTopWidth: 1,
//           borderTopColor: colors.border,
//           backgroundColor: colors.background,
//         }}
//       >
//         <View style={{ flex: 1 }}>
//           <Button
//             title={t("quiz.previous")}
//             variant="outline"
//             onPress={() => setIndex((i) => i - 1)}
//             disabled={index === 0 || submit.isPending}
//           />
//         </View>
//         <View style={{ flex: 1 }}>
//           {isLast ? (
//             <Button title={t("quiz.submit")} onPress={onSubmit} loading={submit.isPending} />
//           ) : (
//             <Button title={t("quiz.next")} onPress={() => setIndex((i) => i + 1)} />
//           )}
//         </View>
//       </View>
//     </View>
//   );
// }
import React, { useState } from "react";
import { Alert, ScrollView, Text, View } from "react-native";
import { useTranslation } from "react-i18next";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import Button from "../../components/common/Button";
import Loader from "../../components/common/Loader";
import Pill from "../../components/common/Pill";
import StepProgress from "../../components/common/StepProgress";
import OptionItem from "../../components/quiz/OptionItem";
import { useQuiz, useSubmitAttempt } from "../../hooks/useQuiz";
import { useTheme } from "../../theme/useTheme";
import { accents } from "../../theme/accents";
import { getErrorMessage } from "../../utils/getErrorMessage";
import type { DocumentStackParamList } from "../../navigation/types";

type Props = NativeStackScreenProps<DocumentStackParamList, "Quiz">;

const LETTERS = ["A", "B", "C", "D", "E", "F"];

export default function QuizScreen({ route, navigation }: Props) {
  const { quizId, documentId } = route.params;
  const { t } = useTranslation();
  const { colors } = useTheme();

  const { data: quiz, isLoading, isError } = useQuiz(quizId);
  const submit = useSubmitAttempt();

  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});

  if (isLoading) return <Loader />;
  if (isError || !quiz || quiz.questions.length === 0) {
    return (
      <View style={{ flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: colors.background }}>
        <Text style={{ color: colors.danger }}>{t("quiz.loadError")}</Text>
      </View>
    );
  }

  const total = quiz.questions.length;
  const question = quiz.questions[index];
  const isLast = index === total - 1;
  const answeredCount = Object.keys(answers).length;
  const unanswered = total - answeredCount;

  const select = (optionId: string) =>
    setAnswers((prev) => {
      const next = { ...prev };
      if (next[question.id] === optionId) delete next[question.id]; // tap again to clear
      else next[question.id] = optionId;
      return next;
    });

  const send = () =>
    submit.mutate(
      {
        quizId,
        answers: quiz.questions.map((q) => ({ questionId: q.id, optionId: answers[q.id] ?? null })),
      },
      {
        onSuccess: (attempt) => navigation.replace("QuizResult", { attemptId: attempt.id, documentId }),
      }
    );

  const onSubmit = () => {
    if (unanswered === 0) return send();
    Alert.alert(t("quiz.unansweredTitle"), t("quiz.unansweredText", { count: unanswered }), [
      { text: t("documents.cancel"), style: "cancel" },
      { text: t("quiz.submitAnyway"), onPress: send },
    ]);
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <ScrollView contentContainerStyle={{ padding: 20, gap: 18 }} showsVerticalScrollIndicator={false}>
        {/* progress */}
        <View style={{ gap: 12 }}>
          <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
            <Text style={{ color: colors.text, fontWeight: "800", fontSize: 15 }}>
              {t("quiz.questionOf", { current: index + 1, total })}
            </Text>
            <Pill label={t("app.quiz.answeredCount", { answered: answeredCount, total })} color={colors.primary} size="sm" />
          </View>
          <StepProgress
            total={total}
            current={index}
            done={quiz.questions.map((q) => !!answers[q.id])}
            onSelect={setIndex}
          />
        </View>

        {/* question */}
        <View
          style={{
            backgroundColor: colors.card,
            borderColor: colors.border,
            borderWidth: 1,
            borderRadius: 24,
            padding: 20,
            gap: 14,
          }}
        >
          {question.slideNumber ? (
            <Pill label={t("quiz.fromSlide", { n: question.slideNumber })} icon="layers" color={accents.slides} size="sm" />
          ) : null}
          <Text style={{ color: colors.text, fontSize: 20, fontWeight: "800", lineHeight: 29 }}>{question.text}</Text>
        </View>

        {/* options */}
        <View style={{ gap: 10 }}>
          {question.options.map((opt, i) => (
            <OptionItem
              key={opt.id}
              letter={LETTERS[i] ?? "•"}
              text={opt.text}
              status={answers[question.id] === opt.id ? "selected" : "default"}
              onPress={() => select(opt.id)}
            />
          ))}
        </View>

        {submit.isError ? <Text style={{ color: colors.danger }}>{getErrorMessage(submit.error)}</Text> : null}
      </ScrollView>

      {/* footer */}
      <View
        style={{
          flexDirection: "row",
          gap: 12,
          padding: 16,
          borderTopWidth: 1,
          borderTopColor: colors.border,
          backgroundColor: colors.background,
        }}
      >
        <View style={{ flex: 1 }}>
          <Button
            title={t("quiz.previous")}
            variant="outline"
            onPress={() => setIndex((i) => i - 1)}
            disabled={index === 0 || submit.isPending}
          />
        </View>
        <View style={{ flex: 1 }}>
          {isLast ? (
            <Button title={t("quiz.submit")} onPress={onSubmit} loading={submit.isPending} />
          ) : (
            <Button title={t("quiz.next")} onPress={() => setIndex((i) => i + 1)} />
          )}
        </View>
      </View>
    </View>
  );
}