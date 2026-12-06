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

// type Props = NativeStackScreenProps<AuthStackParamList, "Register">;

// export default function RegisterScreen({ navigation }: Props) {
//   const { t } = useTranslation();
//   const { colors } = useTheme();
//   const insets = useSafeAreaInsets();
//   const setSession = useAuthStore((s) => s.setSession);

//   const [name, setName] = useState("");
//   const [email, setEmail] = useState("");
//   const [password, setPassword] = useState("");
//   const [confirm, setConfirm] = useState("");
//   const [errors, setErrors] = useState<Record<string, string>>({});

//   const register = useMutation({
//     mutationFn: authApi.register,
//     onSuccess: (data) => setSession(data), // registered users are logged in right away
//   });

//   const submit = () => {
//     const e: Record<string, string> = {};
//     if (name.trim().length < 2) e.name = t("auth.errors.nameRequired");
//     if (!isValidEmail(email)) e.email = t("auth.errors.email");
//     if (password.length < 8) e.password = t("auth.errors.passwordShort");
//     if (confirm !== password) e.confirm = t("auth.errors.passwordMismatch");
//     setErrors(e);
//     if (Object.keys(e).length) return;
//     register.mutate({ name: name.trim(), email: email.trim().toLowerCase(), password });
//   };

//   return (
//     <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined} style={{ flex: 1, backgroundColor: colors.background }}>
//       <ScrollView
//         keyboardShouldPersistTaps="handled"
//         contentContainerStyle={[styles.container, { paddingTop: insets.top + 40 }]}
//       >
//         <Text style={[typography.title, { color: colors.text }]}>{t("auth.register")}</Text>
//         <Text style={{ color: colors.muted, marginTop: 6, marginBottom: 28 }}>{t("auth.registerSubtitle")}</Text>

//         <Input label={t("auth.name")} value={name} onChangeText={setName} error={errors.name} textContentType="name" />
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
//         <Input label={t("auth.password")} value={password} onChangeText={setPassword} error={errors.password} isPassword />
//         <Input label={t("auth.confirmPassword")} value={confirm} onChangeText={setConfirm} error={errors.confirm} isPassword />

//         {register.isError ? (
//           <Text style={{ color: colors.danger, marginBottom: 12 }}>{getErrorMessage(register.error)}</Text>
//         ) : null}

//         <Button title={t("auth.register")} onPress={submit} loading={register.isPending} />

//         <View style={styles.row}>
//           <Text style={{ color: colors.muted }}>{t("auth.haveAccount")} </Text>
//           <Pressable onPress={() => navigation.goBack()}>
//             <Text style={{ color: colors.primary, fontWeight: "600" }}>{t("auth.login")}</Text>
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

type Props = NativeStackScreenProps<AuthStackParamList, "Register">;

// 0 = empty, 1..4 = weak..strong
function strengthOf(pw: string) {
  if (!pw) return 0;
  const score =
    (pw.length >= 8 ? 1 : 0) +
    (/[0-9]/.test(pw) ? 1 : 0) +
    (/[A-Z]|[^A-Za-z0-9]/.test(pw) ? 1 : 0) +
    (pw.length >= 12 ? 1 : 0);
  return Math.max(1, score);
}

export default function RegisterScreen({ navigation }: Props) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const setSession = useAuthStore((s) => s.setSession);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});

  const register = useMutation({
    mutationFn: authApi.register,
    onSuccess: (data) => setSession(data), // registered users are logged in right away
  });

  const submit = () => {
    const e: Record<string, string> = {};
    if (name.trim().length < 2) e.name = t("auth.errors.nameRequired");
    if (!isValidEmail(email)) e.email = t("auth.errors.email");
    if (password.length < 8) e.password = t("auth.errors.passwordShort");
    if (confirm !== password) e.confirm = t("auth.errors.passwordMismatch");
    setErrors(e);
    if (Object.keys(e).length) return;
    register.mutate({ name: name.trim(), email: email.trim().toLowerCase(), password });
  };

  const strength = strengthOf(password);
  const strengthColor = [colors.border, colors.danger, "#F59E0B", colors.primary, colors.success][strength];
  const strengthLabel = ["", "weak", "okay", "good", "strong"][strength];

  return (
    <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined} style={{ flex: 1, backgroundColor: colors.primary }}>
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ flexGrow: 1 }} bounces={false} showsVerticalScrollIndicator={false}>
        <AuthHero compact title={t("plan.auth.createTitle")} subtitle={t("plan.auth.createSubtitle")} />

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
          <Input label={t("auth.name")} value={name} onChangeText={setName} error={errors.name} leftIcon="person-outline" textContentType="name" returnKeyType="next" />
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

          <View>
            <Input label={t("auth.password")} value={password} onChangeText={setPassword} error={errors.password} leftIcon="lock-closed-outline" isPassword />
            {password ? (
              <View style={{ marginTop: -6, marginBottom: 16, gap: 6 }}>
                <View style={{ flexDirection: "row", gap: 4 }}>
                  {[1, 2, 3, 4].map((i) => (
                    <View key={i} style={{ flex: 1, height: 5, borderRadius: 3, backgroundColor: i <= strength ? strengthColor : colors.border }} />
                  ))}
                </View>
                <Text style={{ color: strengthColor, fontSize: 12, fontWeight: "700" }}>{t(`plan.auth.strength.${strengthLabel}`)}</Text>
              </View>
            ) : (
              <Text style={{ color: colors.muted, fontSize: 12, marginTop: -8, marginBottom: 16 }}>{t("plan.auth.passwordHint")}</Text>
            )}
          </View>

          <Input
            label={t("auth.confirmPassword")}
            value={confirm}
            onChangeText={setConfirm}
            error={errors.confirm}
            leftIcon="shield-checkmark-outline"
            isPassword
            returnKeyType="done"
            onSubmitEditing={submit}
          />

          {register.isError ? (
            <View style={{ flexDirection: "row", alignItems: "center", gap: 8, backgroundColor: `${colors.danger}14`, borderRadius: 14, padding: 12, marginBottom: 16 }}>
              <Ionicons name="alert-circle" size={20} color={colors.danger} />
              <Text style={{ color: colors.danger, flex: 1 }}>{getErrorMessage(register.error)}</Text>
            </View>
          ) : null}

          <Button title={t("auth.register")} onPress={submit} loading={register.isPending} />

          <View style={{ flexDirection: "row", justifyContent: "center", marginTop: 24 }}>
            <Text style={{ color: colors.muted }}>{t("auth.haveAccount")} </Text>
            <Pressable onPress={() => navigation.goBack()} hitSlop={8}>
              <Text style={{ color: colors.primary, fontWeight: "800" }}>{t("auth.login")}</Text>
            </Pressable>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}