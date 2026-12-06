// import React from "react";
// import { Text, View } from "react-native";
// import { Ionicons } from "@expo/vector-icons";
// import { useTheme } from "../../theme/useTheme";
// import { typography } from "../../theme/typography";

// type Props = { title: string; text?: string; icon?: keyof typeof Ionicons.glyphMap };

// export default function EmptyState({ title, text, icon = "document-outline" }: Props) {
//   const { colors } = useTheme();
//   return (
//     <View style={{ alignItems: "center", padding: 32, marginTop: 60 }}>
//       <Ionicons name={icon} size={56} color={colors.muted} />
//       <Text style={[typography.heading, { color: colors.text, marginTop: 12 }]}>{title}</Text>
//       {text ? <Text style={{ color: colors.muted, marginTop: 6, textAlign: "center" }}>{text}</Text> : null}
//     </View>
//   );
// }
import React from "react";
import { Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "../../theme/useTheme";
import { typography } from "../../theme/typography";

type Props = {
  title: string;
  text?: string;
  icon?: keyof typeof Ionicons.glyphMap;
  children?: React.ReactNode;
};

export default function EmptyState({ title, text, icon = "document-outline", children }: Props) {
  const { colors } = useTheme();
  return (
    <View style={{ alignItems: "center", paddingHorizontal: 32, paddingVertical: 48, gap: 10 }}>
      <View
        style={{
          width: 104,
          height: 104,
          borderRadius: 52,
          backgroundColor: `${colors.primary}14`,
          alignItems: "center",
          justifyContent: "center",
          marginBottom: 8,
        }}
      >
        <View
          style={{
            width: 76,
            height: 76,
            borderRadius: 38,
            backgroundColor: `${colors.primary}1F`,
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Ionicons name={icon} size={38} color={colors.primary} />
        </View>
      </View>
      <Text style={[typography.heading, { color: colors.text, textAlign: "center" }]}>{title}</Text>
      {text ? <Text style={{ color: colors.muted, textAlign: "center", lineHeight: 21 }}>{text}</Text> : null}
      {children ? <View style={{ alignSelf: "stretch", marginTop: 12 }}>{children}</View> : null}
    </View>
  );
}