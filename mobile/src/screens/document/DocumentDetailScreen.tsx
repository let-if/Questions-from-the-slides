// import React from "react";
// import { Alert, ScrollView, Text, View } from "react-native";
// import { useTranslation } from "react-i18next";
// import type { NativeStackScreenProps } from "@react-navigation/native-stack";
// import Button from "../../components/common/Button";
// import Loader from "../../components/common/Loader";
// import ProcessingSteps from "../../components/document/ProcessingSteps";
// import StatusBadge from "../../components/document/StatusBadge";
// import {
//   useDeleteDocument,
//   useDocument,
//   useDocumentChunks,
//   useGenerateDocument,
//   useQuota,
//   useRetryDocument,
// } from "../../hooks/useDocuments";
// import { useDocumentQuiz } from "../../hooks/useQuiz";
// import { useTheme } from "../../theme/useTheme";
// import { typography } from "../../theme/typography";
// import { formatDate } from "../../utils/formatDate";
// import { formatFileSize } from "../../utils/formatFileSize";
// import { getErrorMessage } from "../../utils/getErrorMessage";
// import type { DocumentStackParamList } from "../../navigation/types";

// type Props = NativeStackScreenProps<DocumentStackParamList, "DocumentDetail">;

// const PREVIEW_LIMIT = 20;

// export default function DocumentDetailScreen({ route, navigation }: Props) {
//   const { documentId } = route.params;
//   const { t } = useTranslation();
//   const { colors } = useTheme();

//   const { data: doc, isLoading, isError } = useDocument(documentId);
//   const del = useDeleteDocument();
//   const retry = useRetryDocument();
//   const generate = useGenerateDocument();
//   const quota = useQuota(doc?.status === "PARSED");
//   const quizInfo = useDocumentQuiz(documentId, doc?.status === "DONE");

//   const showChunks = !!doc && ["PARSED", "GENERATING", "DONE"].includes(doc.status);
//   const chunks = useDocumentChunks(documentId, showChunks);

//   const confirmDelete = () =>
//     Alert.alert(t("documents.deleteTitle"), t("documents.deleteText"), [
//       { text: t("documents.cancel"), style: "cancel" },
//       {
//         text: t("documents.delete"),
//         style: "destructive",
//         onPress: () => del.mutate(documentId, { onSuccess: () => navigation.goBack() }),
//       },
//     ]);

//   if (isLoading) return <Loader />;
//   if (isError || !doc) {
//     return (
//       <View style={{ flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: colors.background }}>
//         <Text style={{ color: colors.danger }}>{t("documents.loadError")}</Text>
//       </View>
//     );
//   }

//   const items = chunks.data?.items ?? [];
//   const quiz = quizInfo.data;
//   const card = { backgroundColor: colors.card, borderColor: colors.border, borderWidth: 1, borderRadius: 14, padding: 16 };

//   return (
//     <ScrollView style={{ backgroundColor: colors.background }} contentContainerStyle={{ padding: 24, gap: 16 }}>
//       <Text style={[typography.title, { color: colors.text }]}>{doc.title}</Text>
//       <StatusBadge status={doc.status} />
//       <Text style={{ color: colors.muted }}>{doc.originalName}</Text>
//       <Text style={{ color: colors.muted }}>
//         {formatFileSize(doc.fileSize)} · {formatDate(doc.createdAt)} · {doc.language}
//         {doc.slideCount ? ` · ${t("documents.slides", { count: doc.slideCount })}` : ""}
//       </Text>

//       {doc.status !== "DONE" ? (
//         <View style={card}>
//           <ProcessingSteps status={doc.status} hasSlides={doc.slideCount != null} />
//         </View>
//       ) : null}

//       {doc.status === "PARSED" ? (
//         <View style={{ gap: 8 }}>
//           <Button
//             title={t("documents.createQuiz")}
//             onPress={() => generate.mutate(doc.id)}
//             loading={generate.isPending}
//             disabled={quota.data?.remaining === 0}
//           />
//           {quota.data ? (
//             <Text style={{ color: colors.muted, textAlign: "center", fontSize: 12 }}>
//               {t("documents.quotaLeft", { remaining: quota.data.remaining, limit: quota.data.limit })}
//             </Text>
//           ) : null}
//           {generate.isError ? <Text style={{ color: colors.danger }}>{getErrorMessage(generate.error)}</Text> : null}
//         </View>
//       ) : null}

//       {doc.status === "FAILED" ? (
//         <View style={[card, { borderColor: colors.danger, gap: 12 }]}>
//           <Text style={{ color: colors.danger, fontWeight: "600" }}>{t("documents.failedTitle")}</Text>
//           <Text style={{ color: colors.text }}>{doc.errorMessage}</Text>
//           {retry.isError ? <Text style={{ color: colors.danger }}>{getErrorMessage(retry.error)}</Text> : null}
//           <Button title={t("documents.retry")} onPress={() => retry.mutate(doc.id)} loading={retry.isPending} />
//         </View>
//       ) : null}

//       {/* {doc.status === "DONE" && quiz ? (
//         <View style={[card, { gap: 12 }]}>
//           <Text style={{ color: colors.muted }}>
//             {quiz.attemptCount > 0
//               ? t("quiz.stats", { count: quiz.attemptCount, best: quiz.bestScore ?? 0, total: quiz.questionCount })
//               : t("quiz.noAttempts")}
//           </Text>
//           <Button
//             title={t("quiz.start")}
//             onPress={() => navigation.navigate("Quiz", { quizId: quiz.id, documentId })}
//           />
//         </View>
//       ) : null} */}
//             {doc.status === "DONE" && quiz ? (
//         <View style={[card, { gap: 12 }]}>
//           <Text style={{ color: colors.muted }}>
//             {quiz.attemptCount > 0
//               ? t("quiz.stats", { count: quiz.attemptCount, best: quiz.bestScore ?? 0, total: quiz.questionCount })
//               : t("quiz.noAttempts")}
//           </Text>
//           <Button
//             title={t("quiz.start")}
//             onPress={() => navigation.navigate("Quiz", { quizId: quiz.id, documentId })}
//           />
//         </View>
//       ) : null}

//       {/* {doc.status === "DONE" ? (
//         <View style={[card, { gap: 10 }]}>
//           <Text style={[typography.heading, { color: colors.text }]}>{t("documents.summaryTitle")}</Text>
//           {doc.summary ? (
//             <Text selectable style={{ color: colors.text, lineHeight: 22 }}>
//               {doc.summary}
//             </Text>
//           ) : null}
//           <Text style={{ color: colors.primary, fontWeight: "600" }}>
//             {t("documents.readyCounts", {
//               questions: doc.counts?.questions ?? 0,
//               cards: doc.counts?.flashcards ?? 0,
//             })}
//           </Text>
//         </View>
//       ) : null} */}
//             {doc.status === "DONE" ? (
//         <View style={[card, { gap: 12 }]}>
//           {quiz ? (
//             <>
//               <Text style={{ color: colors.muted }}>
//                 {quiz.attemptCount > 0
//                   ? t("quiz.stats", { count: quiz.attemptCount, best: quiz.bestScore ?? 0, total: quiz.questionCount })
//                   : t("quiz.noAttempts")}
//               </Text>
//               <Button
//                 title={t("quiz.start")}
//                 onPress={() => navigation.navigate("Quiz", { quizId: quiz.id, documentId })}
//               />
//             </>
//           ) : null}
//           {(doc.counts?.flashcards ?? 0) > 0 ? (
//             <Button
//               title={t("flashcards.study", { count: doc.counts?.flashcards ?? 0 })}
//               variant="outline"
//               onPress={() => navigation.navigate("Flashcards", { documentId })}
//             />
//           ) : null}
//         </View>
//       ) : null}

//       {showChunks && items.length > 0 ? (
//         <View style={{ gap: 10 }}>
//           <Text style={[typography.heading, { color: colors.text }]}>{t("documents.slidesPreview")}</Text>
//           {items.slice(0, PREVIEW_LIMIT).map((c) => (
//             <View key={c.slideNumber} style={[card, { padding: 12 }]}>
//               <Text style={{ color: colors.primary, fontWeight: "600", marginBottom: 4 }}>
//                 {t("documents.slide")} {c.slideNumber}
//               </Text>
//               <Text style={{ color: colors.text }} numberOfLines={4}>
//                 {c.text}
//               </Text>
//             </View>
//           ))}
//           {items.length > PREVIEW_LIMIT ? (
//             <Text style={{ color: colors.muted, textAlign: "center" }}>
//               {t("documents.moreSlides", { count: items.length - PREVIEW_LIMIT })}
//             </Text>
//           ) : null}
//         </View>
//       ) : null}

//       <View style={{ marginTop: 16 }}>
//         <Button title={t("documents.delete")} variant="outline" onPress={confirmDelete} loading={del.isPending} />
//       </View>
//     </ScrollView>
//   );
// }
import React, { useState } from "react";
import { Alert, Pressable, ScrollView, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useTranslation } from "react-i18next";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import Button from "../../components/common/Button";
import Loader from "../../components/common/Loader";
import ActionTile from "../../components/document/ActionTile";
import FileIcon from "../../components/document/FileIcon";
import ProcessingSteps from "../../components/document/ProcessingSteps";
import StatusBadge from "../../components/document/StatusBadge";
import {
  isActive,
  useDeleteDocument,
  useDocument,
  useDocumentChunks,
  useGenerateDocument,
  useQuota,
  useRetryDocument,
} from "../../hooks/useDocuments";
import { useDocumentQuiz } from "../../hooks/useQuiz";
import { useTheme } from "../../theme/useTheme";
import { accents } from "../../theme/accents";
import { typography } from "../../theme/typography";
import { formatDate } from "../../utils/formatDate";
import { formatFileSize } from "../../utils/formatFileSize";
import { getErrorMessage } from "../../utils/getErrorMessage";
import type { DocumentStackParamList } from "../../navigation/types";

type Props = NativeStackScreenProps<DocumentStackParamList, "DocumentDetail">;

const PREVIEW_LIMIT = 20;
const SUMMARY_COLLAPSE_AT = 280;

function MetaChip({ icon, text }: { icon: keyof typeof Ionicons.glyphMap; text: string }) {
  const { colors } = useTheme();
  return (
    <View style={{ flexDirection: "row", alignItems: "center", gap: 5, backgroundColor: `${colors.muted}1A`, borderRadius: 10, paddingHorizontal: 9, paddingVertical: 5 }}>
      <Ionicons name={icon} size={13} color={colors.muted} />
      <Text style={{ color: colors.muted, fontSize: 12, fontWeight: "600" }}>{text}</Text>
    </View>
  );
}

export default function DocumentDetailScreen({ route, navigation }: Props) {
  const { documentId } = route.params;
  const { t } = useTranslation();
  const { colors } = useTheme();

  const { data: doc, isLoading, isError } = useDocument(documentId);
  const del = useDeleteDocument();
  const retry = useRetryDocument();
  const generate = useGenerateDocument();
  const quota = useQuota(doc?.status === "PARSED");
  const quizInfo = useDocumentQuiz(documentId, doc?.status === "DONE");

  const [slidesOpen, setSlidesOpen] = useState(false);
  const [summaryOpen, setSummaryOpen] = useState(false);

  const showChunks = !!doc && ["PARSED", "GENERATING", "DONE"].includes(doc.status);
  const chunks = useDocumentChunks(documentId, showChunks && slidesOpen); // loaded only when opened

  const confirmDelete = () =>
    Alert.alert(t("documents.deleteTitle"), t("documents.deleteText"), [
      { text: t("documents.cancel"), style: "cancel" },
      {
        text: t("documents.delete"),
        style: "destructive",
        onPress: () => del.mutate(documentId, { onSuccess: () => navigation.goBack() }),
      },
    ]);

  if (isLoading) return <Loader />;
  if (isError || !doc) {
    return (
      <View style={{ flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: colors.background }}>
        <Text style={{ color: colors.danger }}>{t("documents.loadError")}</Text>
      </View>
    );
  }

  const items = chunks.data?.items ?? [];
  const quiz = quizInfo.data;
  const cardCount = doc.counts?.flashcards ?? 0;
  const card = { backgroundColor: colors.card, borderColor: colors.border, borderWidth: 1, borderRadius: 20 };
  const longSummary = (doc.summary?.length ?? 0) > SUMMARY_COLLAPSE_AT;

  return (
    <ScrollView style={{ backgroundColor: colors.background }} contentContainerStyle={{ padding: 20, gap: 16, paddingBottom: 40 }}>
      {/* hero */}
      <View style={[card, { padding: 18, gap: 14 }]}>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 14 }}>
          <FileIcon mimeType={doc.mimeType} size={64} />
          <View style={{ flex: 1, gap: 8 }}>
            <Text style={[typography.heading, { color: colors.text, fontSize: 19, lineHeight: 25 }]} numberOfLines={3}>
              {doc.title}
            </Text>
            <StatusBadge status={doc.status} />
          </View>
        </View>

        <Text style={{ color: colors.muted, fontSize: 12 }} numberOfLines={1}>
          {doc.originalName}
        </Text>

        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
          <MetaChip icon="document-outline" text={formatFileSize(doc.fileSize)} />
          <MetaChip icon="calendar-outline" text={formatDate(doc.createdAt)} />
          <MetaChip icon="language-outline" text={doc.language} />
          {doc.slideCount ? <MetaChip icon="layers-outline" text={t("documents.slides", { count: doc.slideCount })} /> : null}
        </View>
      </View>

      {/* processing */}
      {doc.status !== "DONE" ? (
        <View style={[card, { padding: 18, gap: 8 }]}>
          <ProcessingSteps status={doc.status} hasSlides={doc.slideCount != null} />
          {isActive(doc.status) ? (
            <Text style={{ color: colors.muted, fontSize: 12, lineHeight: 18 }}>{t("app.detail.wait")}</Text>
          ) : null}
        </View>
      ) : null}

      {/* slides read: create the quiz */}
      {doc.status === "PARSED" ? (
        <View style={[card, { padding: 16, gap: 10, borderColor: `${colors.primary}55`, backgroundColor: `${colors.primary}0D` }]}>
          <Button
            title={t("documents.createQuiz")}
            onPress={() => generate.mutate(doc.id)}
            loading={generate.isPending}
            disabled={quota.data?.remaining === 0}
          />
          {quota.data ? (
            <Text style={{ color: colors.muted, textAlign: "center", fontSize: 12 }}>
              {t("documents.quotaLeft", { remaining: quota.data.remaining, limit: quota.data.limit })}
            </Text>
          ) : null}
          {generate.isError ? <Text style={{ color: colors.danger }}>{getErrorMessage(generate.error)}</Text> : null}
        </View>
      ) : null}

      {/* failed */}
      {doc.status === "FAILED" ? (
        <View style={[card, { padding: 16, gap: 12, borderColor: `${colors.danger}66`, backgroundColor: `${colors.danger}0D` }]}>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
            <Ionicons name="alert-circle" size={22} color={colors.danger} />
            <Text style={{ color: colors.danger, fontWeight: "800", fontSize: 16 }}>{t("documents.failedTitle")}</Text>
          </View>
          <Text style={{ color: colors.text, lineHeight: 21 }}>{doc.errorMessage}</Text>
          {retry.isError ? <Text style={{ color: colors.danger }}>{getErrorMessage(retry.error)}</Text> : null}
          <Button title={t("documents.retry")} onPress={() => retry.mutate(doc.id)} loading={retry.isPending} />
        </View>
      ) : null}

      {/* study actions */}
      {doc.status === "DONE" && (quiz || cardCount > 0) ? (
        <View style={{ flexDirection: "row", gap: 12 }}>
          {quiz ? (
            <ActionTile
              icon="help-circle"
              color={accents.quiz}
              title={t("quiz.title")}
              subtitle={t("app.detail.questionsCount", { count: quiz.questionCount })}
              caption={
                quiz.attemptCount > 0
                  ? t("quiz.stats", { count: quiz.attemptCount, best: quiz.bestScore ?? 0, total: quiz.questionCount })
                  : t("quiz.noAttempts")
              }
              onPress={() => navigation.navigate("Quiz", { quizId: quiz.id, documentId })}
            />
          ) : null}
          {cardCount > 0 ? (
            <ActionTile
              icon="albums"
              color={accents.cards}
              title={t("flashcards.title")}
              subtitle={t("app.library.cardsCount", { count: cardCount })}
              caption={t("app.detail.cardsCaption")}
              onPress={() => navigation.navigate("Flashcards", { documentId })}
            />
          ) : null}
        </View>
      ) : null}

      {/* summary */}
      {doc.status === "DONE" && doc.summary ? (
        <View style={[card, { padding: 18, gap: 12 }]}>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
            <View style={{ width: 36, height: 36, borderRadius: 12, backgroundColor: `${accents.summary}26`, alignItems: "center", justifyContent: "center" }}>
              <Ionicons name="bulb" size={20} color={accents.summary} />
            </View>
            <Text style={[typography.heading, { color: colors.text }]}>{t("documents.summaryTitle")}</Text>
          </View>

          <Text selectable style={{ color: colors.text, lineHeight: 23, fontSize: 15 }} numberOfLines={summaryOpen || !longSummary ? undefined : 6}>
            {doc.summary}
          </Text>

          {longSummary ? (
            <Pressable onPress={() => setSummaryOpen((o) => !o)} hitSlop={8}>
              <Text style={{ color: colors.primary, fontWeight: "700" }}>
                {summaryOpen ? t("app.detail.readLess") : t("app.detail.readMore")}
              </Text>
            </Pressable>
          ) : null}
        </View>
      ) : null}

      {/* slides */}
      {showChunks ? (
        <View style={{ gap: 10 }}>
          <Pressable
            onPress={() => setSlidesOpen((o) => !o)}
            style={({ pressed }) => [card, { flexDirection: "row", alignItems: "center", gap: 12, padding: 14, opacity: pressed ? 0.9 : 1 }]}
          >
            <View style={{ width: 40, height: 40, borderRadius: 13, backgroundColor: `${accents.slides}1F`, alignItems: "center", justifyContent: "center" }}>
              <Ionicons name="layers" size={20} color={accents.slides} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={{ color: colors.text, fontWeight: "700", fontSize: 15 }}>{t("documents.slidesPreview")}</Text>
              {doc.slideCount ? (
                <Text style={{ color: colors.muted, fontSize: 12 }}>{t("documents.slides", { count: doc.slideCount })}</Text>
              ) : null}
            </View>
            <Ionicons name={slidesOpen ? "chevron-up" : "chevron-down"} size={20} color={colors.muted} />
          </Pressable>

          {slidesOpen
            ? items.slice(0, PREVIEW_LIMIT).map((c) => (
                <View key={c.slideNumber} style={[card, { padding: 14, gap: 6, borderRadius: 16 }]}>
                  <Text style={{ color: accents.slides, fontWeight: "800", fontSize: 12 }}>
                    {t("documents.slide")} {c.slideNumber}
                  </Text>
                  <Text style={{ color: colors.text, lineHeight: 21 }} numberOfLines={4}>
                    {c.text}
                  </Text>
                </View>
              ))
            : null}

          {slidesOpen && items.length > PREVIEW_LIMIT ? (
            <Text style={{ color: colors.muted, textAlign: "center" }}>{t("documents.moreSlides", { count: items.length - PREVIEW_LIMIT })}</Text>
          ) : null}
        </View>
      ) : null}

      {/* delete */}
      <Pressable
        onPress={confirmDelete}
        disabled={del.isPending}
        style={{ flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8, paddingVertical: 14, opacity: del.isPending ? 0.5 : 1 }}
      >
        <Ionicons name="trash-outline" size={18} color={colors.danger} />
        <Text style={{ color: colors.danger, fontWeight: "700" }}>{t("documents.delete")}</Text>
      </Pressable>
    </ScrollView>
  );
}