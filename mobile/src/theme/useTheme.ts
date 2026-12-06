// import { useColorScheme } from "react-native";
// import { darkColors, lightColors } from "./colors";

// export function useTheme() {
//   const scheme = useColorScheme();
//   const isDark = scheme === "dark";
//   return { isDark, colors: isDark ? darkColors : lightColors };
// }
import { useColorScheme } from "react-native";
import { useSettingsStore } from "../store/settingsStore";
import { darkColors, lightColors } from "./colors";

export function useTheme() {
  const system = useColorScheme();
  const mode = useSettingsStore((s) => s.themeMode);

  const isDark = mode === "system" ? system === "dark" : mode === "dark";
  return { isDark, colors: isDark ? darkColors : lightColors };
}