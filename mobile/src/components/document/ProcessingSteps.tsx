// import React from "react";
// import { ActivityIndicator, Text, View } from "react-native";
// import { Ionicons } from "@expo/vector-icons";
// import { useTranslation } from "react-i18next";
// import { useTheme } from "../../theme/useTheme";
// import type { DocumentStatus } from "../../types/document";

// const STEPS = ["upload", "reading", "creating", "ready"] as const;

// type Progress = { done: number; active: number | null; failed: number | null };

// function getProgress(status: DocumentStatus, hasSlides: boolean): Progress {
//   switch (status) {
//     case "UPLOADED":
//     case "PARSING":
//       return { done: 1, active: 1, failed: null };
//     case "PARSED":
//       return { done: 2, active: null, failed: null };
//     case "GENERATING":
//       return { done: 2, active: 2, failed: null };
//     case "DONE":
//       return { done: 4, active: null, failed: null };
//     case "FAILED": {
//       const done = hasSlides ? 2 : 1;
//       return { done, active: null, failed: done };
//     }
//   }
// }

// type Props = { status: DocumentStatus; hasSlides: boolean };

// export default function ProcessingSteps({ status, hasSlides }: Props) {
//   const { t } = useTranslation();
//   const { colors } = useTheme();
//   const p = getProgress(status, hasSlides);

//   return (
//     <View style={{ gap: 12 }}>
//       {STEPS.map((key, i) => {
//         let icon: React.ReactNode;
//         let textColor = colors.muted;

//         if (i < p.done) {
//           icon = <Ionicons name="checkmark-circle" size={22} color={colors.success} />;
//           textColor = colors.text;
//         } else if (i === p.active) {
//           icon = <ActivityIndicator size="small" color={colors.primary} />;
//           textColor = colors.text;
//         } else if (i === p.failed) {
//           icon = <Ionicons name="close-circle" size={22} color={colors.danger} />;
//           textColor = colors.danger;
//         } else {
//           icon = <Ionicons name="ellipse-outline" size={22} color={colors.muted} />;
//         }

//         return (
//           <View key={key} style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
//             <View style={{ width: 24, alignItems: "center" }}>{icon}</View>
//             <Text style={{ color: textColor, fontSize: 15 }}>{t(`documents.steps.${key}`)}</Text>
//           </View>
//         );
//       })}
//     </View>
//   );
// }
import React from "react";
import { ActivityIndicator, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useTranslation } from "react-i18next";
import { useTheme } from "../../theme/useTheme";
import type { DocumentStatus } from "../../types/document";

const STEPS = ["upload", "reading", "creating", "ready"] as const;

type Progress = { done: number; active: number | null; failed: number | null };

function getProgress(status: DocumentStatus, hasSlides: boolean): Progress {
  switch (status) {
    case "UPLOADED":
    case "PARSING":
      return { done: 1, active: 1, failed: null };
    case "PARSED":
      return { done: 2, active: null, failed: null };
    case "GENERATING":
      return { done: 2, active: 2, failed: null };
    case "DONE":
      return { done: 4, active: null, failed: null };
    case "FAILED": {
      const done = hasSlides ? 2 : 1;
      return { done, active: null, failed: done };
    }
  }
}

type Props = { status: DocumentStatus; hasSlides: boolean };

// vertical stepper with a connecting line
export default function ProcessingSteps({ status, hasSlides }: Props) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const p = getProgress(status, hasSlides);

  return (
    <View>
      {STEPS.map((key, i) => {
        const isDone = i < p.done;
        const isActiveStep = i === p.active;
        const isFailed = i === p.failed;

        const circle = isDone
          ? { bg: colors.success, border: colors.success }
          : isFailed
          ? { bg: colors.danger, border: colors.danger }
          : isActiveStep
          ? { bg: `${colors.primary}1A`, border: colors.primary }
          : { bg: "transparent", border: colors.border };

        const labelColor = isFailed ? colors.danger : isDone || isActiveStep ? colors.text : colors.muted;

        return (
          <View key={key} style={{ flexDirection: "row", gap: 14 }}>
            <View style={{ alignItems: "center" }}>
              <View
                style={{
                  width: 28,
                  height: 28,
                  borderRadius: 14,
                  borderWidth: 2,
                  backgroundColor: circle.bg,
                  borderColor: circle.border,
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                {isDone ? (
                  <Ionicons name="checkmark" size={16} color="#FFFFFF" />
                ) : isFailed ? (
                  <Ionicons name="close" size={16} color="#FFFFFF" />
                ) : isActiveStep ? (
                  <ActivityIndicator size="small" color={colors.primary} style={{ transform: [{ scale: 0.7 }] }} />
                ) : null}
              </View>
              {i < STEPS.length - 1 ? (
                <View
                  style={{
                    width: 2,
                    flex: 1,
                    minHeight: 16,
                    marginVertical: 2,
                    backgroundColor: i < p.done - 1 ? colors.success : colors.border,
                  }}
                />
              ) : null}
            </View>

            <Text
              style={{
                color: labelColor,
                fontSize: 15,
                fontWeight: isActiveStep ? "700" : "500",
                paddingTop: 3,
                paddingBottom: 14,
              }}
            >
              {t(`documents.steps.${key}`)}
            </Text>
          </View>
        );
      })}
    </View>
  );
}