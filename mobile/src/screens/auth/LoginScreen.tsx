// import React, { useState } from "react";
// import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
// import { useMutation } from "@tanstack/react-query";
// import { useTranslation } from "react-i18next";
// import { useSafeAreaInsets } from "react-native-safe-area-context";
// import type { NativeStackScreenProps } from "@react-navigation/native-stack";
// import Button from "../../components/common/Button";
// import Input from "../../components/common/Input";
// import { authApi } from "../../api/auth.api";
// import { useAuthStore } from "../../store/authStore";
// import { useTheme } from "../../theme/useTheme";
// import { typography } from "../../theme/typography";
// import { getErrorMessage } from "../../utils/getErrorMessage";
// import { isValidEmail } from "../../utils/validators";
// import type { AuthStackParamList } from "../../navigation/types";

// type Props = NativeStackScreenProps<AuthStackParamList, "Login">;

// export default function LoginScreen({ navigation }: Props) {
//   const { t } = useTranslation();
//   const { colors } = useTheme();
//   const insets = useSafeAreaInsets();
//   const setSession = useAuthStore((s) => s.setSession);

//   const [email, setEmail] = useState("");
//   const [password, setPassword] = useState("");
//   const [errors, setErrors] = useState<{ email?: string; password?: string }>({});

//   const login = useMutation({
//     mutationFn: authApi.login,
//     onSuccess: (data) => setSession(data), // saves to device; navigator switches to the app
//   });

//   const submit = () => {
//     const e: typeof errors = {};
//     if (!isValidEmail(email)) e.email = t("auth.errors.email");
//     if (!password) e.password = t("auth.errors.passwordRequired");
//     setErrors(e);
//     if (Object.keys(e).length) return;
//     login.mutate({ email: email.trim().toLowerCase(), password });
//   };

//   return (
//     <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined} style={{ flex: 1, backgroundColor: colors.background }}>
//       <ScrollView
//         keyboardShouldPersistTaps="handled"
//         contentContainerStyle={[styles.container, { paddingTop: insets.top + 60 }]}
//       >
//         <Text style={[typography.title, { color: colors.text }]}>{t("appName")}</Text>
//         <Text style={{ color: colors.muted, marginTop: 6, marginBottom: 32 }}>{t("auth.loginSubtitle")}</Text>

//         <Input
//           label={t("auth.email")}
//           value={email}
//           onChangeText={setEmail}
//           error={errors.email}
//           autoCapitalize="none"
//           autoCorrect={false}
//           keyboardType="email-address"
//           textContentType="emailAddress"
//         />
//         <Input
//           label={t("auth.password")}
//           value={password}
//           onChangeText={setPassword}
//           error={errors.password}
//           isPassword
//           textContentType="password"
//         />

//         {login.isError ? (
//           <Text style={{ color: colors.danger, marginBottom: 12 }}>{getErrorMessage(login.error)}</Text>
//         ) : null}

//         <Button title={t("auth.login")} onPress={submit} loading={login.isPending} />

//         <View style={styles.row}>
//           <Text style={{ color: colors.muted }}>{t("auth.noAccount")} </Text>
//           <Pressable onPress={() => navigation.navigate("Register")}>
//             <Text style={{ color: colors.primary, fontWeight: "600" }}>{t("auth.register")}</Text>
//           </Pressable>
//         </View>
//       </ScrollView>
//     </KeyboardAvoidingView>
//   );
// }

// const styles = StyleSheet.create({
//   container: { paddingHorizontal: 24, paddingBottom: 40 },
//   row: { flexDirection: "row", justifyContent: "center", marginTop: 20 },
// });
import React, { useState } from "react";
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useMutation } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import AuthHero from "../../components/auth/AuthHero";
import Button from "../../components/common/Button";
import Input from "../../components/common/Input";
import { authApi } from "../../api/auth.api";
import { useAuthStore } from "../../store/authStore";
import { useTheme } from "../../theme/useTheme";
import { getErrorMessage } from "../../utils/getErrorMessage";
import { isValidEmail } from "../../utils/validators";
import type { AuthStackParamList } from "../../navigation/types";

type Props = NativeStackScreenProps<AuthStackParamList, "Login">;

export default function LoginScreen({ navigation }: Props) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const setSession = useAuthStore((s) => s.setSession);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});

  const login = useMutation({
    mutationFn: authApi.login,
    onSuccess: (data) => setSession(data), // saves to the device; the navigator switches to the app
  });

  const submit = () => {
    const e: typeof errors = {};
    if (!isValidEmail(email)) e.email = t("auth.errors.email");
    if (!password) e.password = t("auth.errors.passwordRequired");
    setErrors(e);
    if (Object.keys(e).length) return;
    login.mutate({ email: email.trim().toLowerCase(), password });
  };

  return (
    <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined} style={{ flex: 1, backgroundColor: colors.primary }}>
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ flexGrow: 1 }} bounces={false} showsVerticalScrollIndicator={false}>
        <AuthHero title={t("plan.auth.welcomeBack")} subtitle={t("plan.auth.loginSubtitle")} />

        <View
          style={{
            flex: 1,
            backgroundColor: colors.background,
            borderTopLeftRadius: 32,
            borderTopRightRadius: 32,
            marginTop: -32,
            paddingHorizontal: 24,
            paddingTop: 32,
            paddingBottom: 40,
          }}
        >
          <Input
            label={t("auth.email")}
            value={email}
            onChangeText={setEmail}
            error={errors.email}
            leftIcon="mail-outline"
            autoCapitalize="none"
            autoCorrect={false}
            keyboardType="email-address"
            textContentType="emailAddress"
            returnKeyType="next"
          />
          <Input
            label={t("auth.password")}
            value={password}
            onChangeText={setPassword}
            error={errors.password}
            leftIcon="lock-closed-outline"
            isPassword
            textContentType="password"
            returnKeyType="done"
            onSubmitEditing={submit}
          />

          {login.isError ? (
            <View style={{ flexDirection: "row", alignItems: "center", gap: 8, backgroundColor: `${colors.danger}14`, borderRadius: 14, padding: 12, marginBottom: 16 }}>
              <Ionicons name="alert-circle" size={20} color={colors.danger} />
              <Text style={{ color: colors.danger, flex: 1 }}>{getErrorMessage(login.error)}</Text>
            </View>
          ) : null}

          <Button title={t("auth.login")} onPress={submit} loading={login.isPending} />

          <View style={{ flexDirection: "row", justifyContent: "center", marginTop: 24 }}>
            <Text style={{ color: colors.muted }}>{t("auth.noAccount")} </Text>
            <Pressable onPress={() => navigation.navigate("Register")} hitSlop={8}>
              <Text style={{ color: colors.primary, fontWeight: "800" }}>{t("auth.register")}</Text>
            </Pressable>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}