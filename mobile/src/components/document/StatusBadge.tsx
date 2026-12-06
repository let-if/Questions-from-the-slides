// // import React from "react";
// // import { Text, View } from "react-native";
// // import { useTranslation } from "react-i18next";
// // import { useTheme } from "../../theme/useTheme";
// // import type { DocumentStatus } from "../../types/document";

// // export default function StatusBadge({ status }: { status: DocumentStatus }) {
// //   const { t } = useTranslation();
// //   const { colors } = useTheme();

// //   const color =
// //     status === "DONE" ? colors.success : status === "FAILED" ? colors.danger : colors.primary;

// //   return (
// //     <View style={{ alignSelf: "flex-start", borderColor: color, borderWidth: 1, borderRadius: 20, paddingHorizontal: 10, paddingVertical: 3 }}>
// //       <Text style={{ color, fontSize: 12, fontWeight: "600" }}>{t(`documents.status.${status}`)}</Text>
// //     </View>
// //   );
// // }
// import React from "react";
// import { ActivityIndicator, Text, View } from "react-native";
// import { useTranslation } from "react-i18next";
// import { isActive } from "../../hooks/useDocuments";
// import { useTheme } from "../../theme/useTheme";
// import type { DocumentStatus } from "../../types/document";

// export default function StatusBadge({ status }: { status: DocumentStatus }) {
//   const { t } = useTranslation();
//   const { colors } = useTheme();

//   const color =
//     status === "DONE" ? colors.success : status === "FAILED" ? colors.danger : colors.primary;

//   return (
//     <View
//       style={{
//         alignSelf: "flex-start",
//         flexDirection: "row",
//         alignItems: "center",
//         gap: 6,
//         borderColor: color,
//         borderWidth: 1,
//         borderRadius: 20,
//         paddingHorizontal: 10,
//         paddingVertical: 3,
//       }}
//     >
//       {isActive(status) ? <ActivityIndicator size="small" color={color} /> : null}
//       <Text style={{ color, fontSize: 12, fontWeight: "600" }}>{t(`documents.status.${status}`)}</Text>
//     </View>
//   );
// }
import React from "react";
import { ActivityIndicator, Text, View } from "react-native";
import { useTranslation } from "react-i18next";
import { isActive } from "../../hooks/useDocuments";
import { useTheme } from "../../theme/useTheme";
import { accents } from "../../theme/accents";
import type { DocumentStatus } from "../../types/document";

type Props = { status: DocumentStatus; size?: "sm" | "md" };

export default function StatusBadge({ status, size = "md" }: Props) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const small = size === "sm";

  const color =
    status === "DONE"
      ? colors.success
      : status === "FAILED"
      ? colors.danger
      : status === "PARSED"
      ? accents.summary
      : colors.primary;

  return (
    <View
      style={{
        flexDirection: "row",
        alignItems: "center",
        alignSelf: "flex-start",
        gap: 6,
        backgroundColor: `${color}1F`,
        borderRadius: 20,
        paddingHorizontal: small ? 8 : 11,
        paddingVertical: small ? 3 : 5,
      }}
    >
      {isActive(status) ? (
        <ActivityIndicator size="small" color={color} style={{ transform: [{ scale: 0.6 }], marginHorizontal: -5 }} />
      ) : (
        <View style={{ width: 7, height: 7, borderRadius: 4, backgroundColor: color }} />
      )}
      <Text style={{ color, fontSize: small ? 11 : 12, fontWeight: "700" }}>{t(`documents.status.${status}`)}</Text>
    </View>
  );
}