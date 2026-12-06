import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { useTranslation } from "react-i18next";
import HomeScreen from "../screens/home/HomeScreen";
import ScheduleScreen from "../screens/schedule/ScheduleScreen";
import ScheduleEditScreen from "../screens/schedule/ScheduleEditScreen";
import { useTheme } from "../theme/useTheme";
import type { HomeStackParamList } from "./types";

const Stack = createNativeStackNavigator<HomeStackParamList>();

export default function HomeStack() {
  const { t } = useTranslation();
  const { colors } = useTheme();

  return (
    <Stack.Navigator
      screenOptions={{
        headerShadowVisible: false,
        headerStyle: { backgroundColor: colors.background },
        headerTitleStyle: { fontWeight: "700" },
        contentStyle: { backgroundColor: colors.background },
      }}
    >
      <Stack.Screen name="HomeMain" component={HomeScreen} options={{ headerShown: false }} />
      <Stack.Screen name="Schedule" component={ScheduleScreen} options={{ title: t("plan.schedule.title") }} />
      <Stack.Screen name="ScheduleEdit" component={ScheduleEditScreen} options={{ title: t("plan.schedule.newTitle") }} />
    </Stack.Navigator>
  );
}