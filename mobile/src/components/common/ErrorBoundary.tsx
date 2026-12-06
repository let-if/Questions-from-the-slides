import React from "react";
import { Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useTranslation } from "react-i18next";
import Button from "./Button";
import { useTheme } from "../../theme/useTheme";
import { typography } from "../../theme/typography";

function Fallback({ onRetry }: { onRetry: () => void }) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  return (
    <View style={{ flex: 1, alignItems: "center", justifyContent: "center", padding: 32, gap: 12, backgroundColor: colors.background }}>
      <Ionicons name="warning-outline" size={56} color={colors.danger} />
      <Text style={[typography.heading, { color: colors.text }]}>{t("app.errors.title")}</Text>
      <Text style={{ color: colors.muted, textAlign: "center" }}>{t("app.errors.text")}</Text>
      <View style={{ alignSelf: "stretch", marginTop: 12 }}>
        <Button title={t("app.errors.retry")} onPress={onRetry} />
      </View>
    </View>
  );
}

type State = { hasError: boolean };

// catches unexpected crashes while drawing screens, so the user never sees a white screen
export default class ErrorBoundary extends React.Component<{ children: React.ReactNode }, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  componentDidCatch(error: unknown) {
    console.error("UI crashed:", error);
  }

  render() {
    if (this.state.hasError) return <Fallback onRetry={() => this.setState({ hasError: false })} />;
    return this.props.children;
  }
}