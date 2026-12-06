// import React from "react";
// import { Pressable, Text, View } from "react-native";
// import { Ionicons } from "@expo/vector-icons";
// import { useTheme } from "../../theme/useTheme";
// import { typography } from "../../theme/typography";
// import { formatDate } from "../../utils/formatDate";
// import { formatFileSize } from "../../utils/formatFileSize";
// import StatusBadge from "./StatusBadge";
// import type { DocumentItem } from "../../types/document";
// import { useTranslation } from "react-i18next";
// type Props = { doc: DocumentItem; onPress: () => void; onLongPress?: () => void };

// export default function DocumentCard({ doc, onPress, onLongPress }: Props) {
//   const { colors } = useTheme();
//   const isPdf = doc.mimeType === "application/pdf";
//   const { t } = useTranslation();

//   return (
    
//     <Pressable
//       onPress={onPress}
//       onLongPress={onLongPress}
//       style={({ pressed }) => ({
//         flexDirection: "row",
//         gap: 12,
//         backgroundColor: colors.card,
//         borderColor: colors.border,
//         borderWidth: 1,
//         borderRadius: 14,
//         padding: 14,
//         opacity: pressed ? 0.85 : 1,
//       })}
//     >
//       <Ionicons name={isPdf ? "document-text-outline" : "easel-outline"} size={32} color={colors.primary} />
//       <View style={{ flex: 1, gap: 6 }}>
//         <Text style={[typography.heading, { color: colors.text }]} numberOfLines={1}>
//           {doc.title}
//         </Text>
//        <Text style={{ color: colors.muted, fontSize: 12 }}>
//   {formatFileSize(doc.fileSize)} · {formatDate(doc.createdAt)}
//   {doc.slideCount ? ` · ${t("documents.slides", { count: doc.slideCount })}` : ""}
// </Text>
//         <StatusBadge status={doc.status} />
//       </View>
//     </Pressable>
//   );
// }
import React from "react";
import { Pressable, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useTranslation } from "react-i18next";
import Pill from "../common/Pill";
import { useTheme } from "../../theme/useTheme";
import { accents } from "../../theme/accents";
import { typography } from "../../theme/typography";
import { formatDate } from "../../utils/formatDate";
import { formatFileSize } from "../../utils/formatFileSize";
import FileIcon from "./FileIcon";
import StatusBadge from "./StatusBadge";
import type { DocumentItem } from "../../types/document";

type Props = {
  doc: DocumentItem;
  onPress: () => void;
  onLongPress?: () => void;
  onMore?: () => void;
};

export default function DocumentCard({ doc, onPress, onLongPress, onMore }: Props) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const cards = doc.counts?.flashcards ?? 0;
  const hasQuiz = (doc.counts?.quizzes ?? 0) > 0;

  return (
    <Pressable
      onPress={onPress}
      onLongPress={onLongPress}
      style={({ pressed }) => ({
        backgroundColor: colors.card,
        borderColor: colors.border,
        borderWidth: 1,
        borderRadius: 20,
        padding: 14,
        gap: 12,
        opacity: pressed ? 0.92 : 1,
        transform: [{ scale: pressed ? 0.99 : 1 }],
      })}
    >
      <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
        <FileIcon mimeType={doc.mimeType} size={54} />

        <View style={{ flex: 1, gap: 4 }}>
          <Text style={[typography.heading, { color: colors.text }]} numberOfLines={2}>
            {doc.title}
          </Text>
          <Text style={{ color: colors.muted, fontSize: 12 }} numberOfLines={1}>
            {formatFileSize(doc.fileSize)} · {formatDate(doc.createdAt)}
            {doc.slideCount ? ` · ${t("documents.slides", { count: doc.slideCount })}` : ""}
          </Text>
        </View>

        {onMore ? (
          <Pressable onPress={onMore} hitSlop={12} accessibilityLabel={t("documents.delete")}>
            <Ionicons name="ellipsis-vertical" size={20} color={colors.muted} />
          </Pressable>
        ) : null}
      </View>

      <View style={{ flexDirection: "row", flexWrap: "wrap", alignItems: "center", gap: 8 }}>
        <StatusBadge status={doc.status} size="sm" />
        {doc.status === "DONE" && hasQuiz ? (
          <Pill label={t("quiz.title")} icon="help-circle" color={accents.quiz} size="sm" />
        ) : null}
        {doc.status === "DONE" && cards > 0 ? (
          <Pill label={t("app.library.cardsCount", { count: cards })} icon="albums" color={accents.cards} size="sm" />
        ) : null}
      </View>
    </Pressable>
  );
}