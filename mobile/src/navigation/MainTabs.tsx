// import React from "react";
// import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
// import { Ionicons } from "@expo/vector-icons";
// import { useTranslation } from "react-i18next";
// import HomeScreen from "../screens/home/HomeScreen";
// import ProgressScreen from "../screens/progress/ProgressScreen";
// import SettingsScreen from "../screens/settings/SettingsScreen";
// import DocumentStack from "./DocumentStack";
// import { useTheme } from "../theme/useTheme";
// import type { MainTabsParamList } from "./types";

// const Tab = createBottomTabNavigator<MainTabsParamList>();

// const icons: Record<keyof MainTabsParamList, keyof typeof Ionicons.glyphMap> = {
//   Home: "home-outline",
//   Library: "library-outline",
//   Progress: "stats-chart-outline",
//   Settings: "settings-outline",
// };

// export default function MainTabs() {
//   const { t } = useTranslation();
//   const { colors } = useTheme();

//   return (
//     <Tab.Navigator
//       screenOptions={({ route }) => ({
//         tabBarIcon: ({ color, size }) => <Ionicons name={icons[route.name]} size={size} color={color} />,
//         tabBarActiveTintColor: colors.primary,
//       })}
//     >
//       <Tab.Screen name="Home" component={HomeScreen} options={{ title: t("tabs.home") }} />
//       <Tab.Screen name="Library" component={DocumentStack} options={{ title: t("tabs.library"), headerShown: false }} />
//       <Tab.Screen name="Progress" component={ProgressScreen} options={{ title: t("tabs.progress") }} />
//       <Tab.Screen name="Settings" component={SettingsScreen} options={{ title: t("tabs.settings") }} />
//     </Tab.Navigator>
//   );
// }
import React from "react";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { Ionicons } from "@expo/vector-icons";
import { useTranslation } from "react-i18next";
import ScheduleNotificationSync from "../components/schedule/ScheduleNotificationSync";
import ProgressScreen from "../screens/progress/ProgressScreen";
import SettingsScreen from "../screens/settings/SettingsScreen";
import DocumentStack from "./DocumentStack";
import HomeStack from "./HomeStack";
import { useTheme } from "../theme/useTheme";
import type { MainTabsParamList } from "./types";

const Tab = createBottomTabNavigator<MainTabsParamList>();

const icons: Record<keyof MainTabsParamList, keyof typeof Ionicons.glyphMap> = {
  Home: "home-outline",
  Library: "library-outline",
  Progress: "stats-chart-outline",
  Settings: "settings-outline",
};

export default function MainTabs() {
  const { t } = useTranslation();
  const { colors } = useTheme();

  return (
    <>
      <Tab.Navigator
        screenOptions={({ route }) => ({
          tabBarIcon: ({ color, size }) => <Ionicons name={icons[route.name]} size={size} color={color} />,
          tabBarActiveTintColor: colors.primary,
        })}
      >
        <Tab.Screen name="Home" component={HomeStack} options={{ title: t("tabs.home"), headerShown: false }} />
        <Tab.Screen name="Library" component={DocumentStack} options={{ title: t("tabs.library"), headerShown: false }} />
        <Tab.Screen name="Progress" component={ProgressScreen} options={{ title: t("tabs.progress") }} />
        <Tab.Screen name="Settings" component={SettingsScreen} options={{ title: t("tabs.settings") }} />
      </Tab.Navigator>
      <ScheduleNotificationSync />
    </>
  );
}