// import React from "react";
// import { Pressable, Text, View } from "react-native";
// import { Ionicons } from "@expo/vector-icons";
// import { useTheme } from "../../theme/useTheme";

// type Status = "default" | "selected" | "correct" | "wrong";

// type Props = {
//   letter: string;
//   text: string;
//   status?: Status;
//   tag?: string;
//   onPress?: () => void;
// };

// export default function OptionItem({ letter, text, status = "default", tag, onPress }: Props) {
//   const { colors } = useTheme();

//   const accent =
//     status === "correct" ? colors.success
//     : status === "wrong" ? colors.danger
//     : status === "selected" ? colors.primary
//     : colors.border;

//   const tinted = status !== "default";

//   return (
//     <Pressable
//       onPress={onPress}
//       disabled={!onPress}
//       style={{
//         flexDirection: "row",
//         alignItems: "center",
//         gap: 12,
//         padding: 14,
//         borderRadius: 12,
//         borderWidth: 1.5,
//         borderColor: accent,
//         backgroundColor: tinted ? `${accent}22` : colors.card,
//       }}
//     >
//       <View
//         style={{
//           width: 30,
//           height: 30,
//           borderRadius: 15,
//           borderWidth: 1.5,
//           borderColor: accent,
//           alignItems: "center",
//           justifyContent: "center",
//         }}
//       >
//         <Text style={{ color: tinted ? accent : colors.muted, fontWeight: "700" }}>{letter}</Text>
//       </View>

//       <View style={{ flex: 1 }}>
//         <Text style={{ color: colors.text, fontSize: 15 }}>{text}</Text>
//         {tag ? <Text style={{ color: accent, fontSize: 12, marginTop: 2, fontWeight: "600" }}>{tag}</Text> : null}
//       </View>

//       {status === "correct" ? <Ionicons name="checkmark-circle" size={22} color={colors.success} /> : null}
//       {status === "wrong" ? <Ionicons name="close-circle" size={22} color={colors.danger} /> : null}
//     </Pressable>
//   );
// }
import React from "react";
import { Pressable, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "../../theme/useTheme";

type Status = "default" | "selected" | "correct" | "wrong";

type Props = {
  letter: string;
  text: string;
  status?: Status;
  tag?: string;
  onPress?: () => void;
};

export default function OptionItem({ letter, text, status = "default", tag, onPress }: Props) {
  const { colors } = useTheme();

  const accent =
    status === "correct" ? colors.success
    : status === "wrong" ? colors.danger
    : status === "selected" ? colors.primary
    : colors.border;

  const filled = status !== "default";

  return (
    <Pressable
      onPress={onPress}
      disabled={!onPress}
      style={({ pressed }) => ({
        flexDirection: "row",
        alignItems: "center",
        gap: 14,
        minHeight: 60,
        paddingVertical: 12,
        paddingHorizontal: 14,
        borderRadius: 18,
        borderWidth: 1.5,
        borderColor: accent,
        backgroundColor: filled ? `${accent}14` : colors.card,
        opacity: pressed && onPress ? 0.9 : 1,
        transform: [{ scale: pressed && onPress ? 0.99 : 1 }],
      })}
    >
      <View
        style={{
          width: 34,
          height: 34,
          borderRadius: 17,
          borderWidth: filled ? 0 : 1.5,
          borderColor: colors.border,
          backgroundColor: filled ? accent : "transparent",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        {status === "correct" ? (
          <Ionicons name="checkmark" size={20} color="#FFFFFF" />
        ) : status === "wrong" ? (
          <Ionicons name="close" size={20} color="#FFFFFF" />
        ) : (
          <Text style={{ color: filled ? "#FFFFFF" : colors.muted, fontWeight: "800", fontSize: 15 }}>{letter}</Text>
        )}
      </View>

      <View style={{ flex: 1 }}>
        <Text style={{ color: colors.text, fontSize: 15, lineHeight: 21, fontWeight: filled ? "600" : "500" }}>{text}</Text>
        {tag ? <Text style={{ color: accent, fontSize: 12, marginTop: 3, fontWeight: "700" }}>{tag}</Text> : null}
      </View>
    </Pressable>
  );
}