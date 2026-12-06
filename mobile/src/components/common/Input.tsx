// import React, { useState } from "react";
// import { Pressable, StyleSheet, Text, TextInput, TextInputProps, View } from "react-native";
// import { Ionicons } from "@expo/vector-icons";
// import { useTheme } from "../../theme/useTheme";
// import { radius } from "../../theme/spacing";

// type Props = TextInputProps & { label?: string; error?: string; isPassword?: boolean };

// export default function Input({ label, error, isPassword, style, ...rest }: Props) {
//   const { colors } = useTheme();
//   const [hidden, setHidden] = useState(true);

//   return (
//     <View style={styles.wrap}>
//       {label ? <Text style={[styles.label, { color: colors.muted }]}>{label}</Text> : null}
//       <View>
//         <TextInput
//           placeholderTextColor={colors.muted}
//           secureTextEntry={isPassword ? hidden : rest.secureTextEntry}
//           style={[
//             styles.input,
//             {
//               color: colors.text,
//               backgroundColor: colors.card,
//               borderColor: error ? colors.danger : colors.border,
//               paddingRight: isPassword ? 44 : 14,
//             },
//             style,
//           ]}
//           {...rest}
//         />
//         {isPassword ? (
//           <Pressable onPress={() => setHidden((h) => !h)} style={styles.eye} hitSlop={10}>
//             <Ionicons name={hidden ? "eye-off-outline" : "eye-outline"} size={20} color={colors.muted} />
//           </Pressable>
//         ) : null}
//       </View>
//       {error ? <Text style={[styles.error, { color: colors.danger }]}>{error}</Text> : null}
//     </View>
//   );
// }

// const styles = StyleSheet.create({
//   wrap: { marginBottom: 14 },
//   label: { fontSize: 13, marginBottom: 6 },
//   input: { height: 48, borderWidth: 1, borderRadius: radius.md, paddingLeft: 14, fontSize: 15 },
//   eye: { position: "absolute", right: 14, top: 14 },
//   error: { fontSize: 12, marginTop: 4 },
// });
import React, { useState } from "react";
import { Pressable, Text, TextInput, TextInputProps, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "../../theme/useTheme";

type Props = TextInputProps & {
  label?: string;
  error?: string;
  isPassword?: boolean;
  leftIcon?: keyof typeof Ionicons.glyphMap;
};

export default function Input({ label, error, isPassword, leftIcon, style, onFocus, onBlur, ...rest }: Props) {
  const { colors } = useTheme();
  const [hidden, setHidden] = useState(true);
  const [focused, setFocused] = useState(false);
  const multiline = !!rest.multiline;
  const border = error ? colors.danger : focused ? colors.primary : colors.border;

  return (
    <View style={{ marginBottom: 16 }}>
      {label ? <Text style={{ color: colors.text, fontSize: 13, fontWeight: "700", marginBottom: 8 }}>{label}</Text> : null}

      <View
        style={{
          flexDirection: "row",
          alignItems: multiline ? "flex-start" : "center",
          minHeight: multiline ? 104 : 54,
          borderRadius: 16,
          borderWidth: 1.5,
          borderColor: border,
          backgroundColor: focused ? `${colors.primary}0D` : colors.card,
          paddingHorizontal: 14,
          paddingVertical: multiline ? 12 : 0,
          gap: 10,
        }}
      >
        {leftIcon ? (
          <Ionicons
            name={leftIcon}
            size={20}
            color={focused ? colors.primary : colors.muted}
            style={multiline ? { marginTop: 2 } : undefined}
          />
        ) : null}

        <TextInput
          {...rest}
          placeholderTextColor={colors.muted}
          selectionColor={colors.primary}
          secureTextEntry={isPassword ? hidden : rest.secureTextEntry}
          textAlignVertical={multiline ? "top" : "center"}
          style={[{ flex: 1, color: colors.text, fontSize: 16, paddingVertical: 0, minHeight: multiline ? 80 : undefined }, style]}
          onFocus={(e) => {
            setFocused(true);
            onFocus?.(e);
          }}
          onBlur={(e) => {
            setFocused(false);
            onBlur?.(e);
          }}
        />

        {isPassword ? (
          <Pressable onPress={() => setHidden((h) => !h)} hitSlop={10}>
            <Ionicons name={hidden ? "eye-off-outline" : "eye-outline"} size={20} color={colors.muted} />
          </Pressable>
        ) : null}
      </View>

      {error ? <Text style={{ color: colors.danger, fontSize: 12, marginTop: 6 }}>{error}</Text> : null}
    </View>
  );
}