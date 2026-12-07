// import React from "react";
// import { createNativeStackNavigator } from "@react-navigation/native-stack";
// import { useTranslation } from "react-i18next";
// import HomeScreen from "../screens/home/HomeScreen";
// import ScheduleScreen from "../screens/schedule/ScheduleScreen";
// import ScheduleEditScreen from "../screens/schedule/ScheduleEditScreen";
// import { useTheme } from "../theme/useTheme";
// import type { HomeStackParamList } from "./types";

// const Stack = createNativeStackNavigator<HomeStackParamList>();

// export default function HomeStack() {
//   const { t } = useTranslation();
//   const { colors } = useTheme();

//   return (
//     <Stack.Navigator
//       screenOptions={{
//         headerShadowVisible: false,
//         headerStyle: { backgroundColor: colors.background },
//         headerTitleStyle: { fontWeight: "700" },
//         contentStyle: { backgroundColor: colors.background },
//       }}
//     >
//       <Stack.Screen name="HomeMain" component={HomeScreen} options={{ headerShown: false }} />
//       <Stack.Screen name="Schedule" component={ScheduleScreen} options={{ title: t("plan.schedule.title") }} />
//       <Stack.Screen name="ScheduleEdit" component={ScheduleEditScreen} options={{ title: t("plan.schedule.newTitle") }} />
//     </Stack.Navigator>
//   );
// }
import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { useTranslation } from "react-i18next";
import TaskNotificationSync from "../screens/tasks/TaskNotificationSync";
import GpaPlannerScreen from "../screens/gpa/GpaPlannerScreen";
import GpaScreen from "../screens/gpa/GpaScreen";
import GpaSemesterScreen from "../screens/gpa/GpaSemesterScreen";
import HomeScreen from "../screens/home/HomeScreen";
import ScheduleEditScreen from "../screens/schedule/ScheduleEditScreen";
import ScheduleScreen from "../screens/schedule/ScheduleScreen";
import TaskEditScreen from "../screens/tasks/TaskEditScreen";
import TasksScreen from "../screens/tasks/TasksScreen";
import { useTheme } from "../theme/useTheme";
import type { HomeStackParamList } from "./types";

const Stack = createNativeStackNavigator<HomeStackParamList>();

export default function HomeStack() {
  const { t } = useTranslation();
  const { colors } = useTheme();

  return (
    <>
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
        <Stack.Screen name="Tasks" component={TasksScreen} options={{ title: t("tasks.title") }} />
        <Stack.Screen name="TaskEdit" component={TaskEditScreen} options={{ title: t("tasks.newTitle") }} />
        <Stack.Screen name="Gpa" component={GpaScreen} options={{ title: t("gpa.title") }} />
        <Stack.Screen name="GpaSemester" component={GpaSemesterScreen} options={{ title: t("gpa.addSemester") }} />
        <Stack.Screen name="GpaPlanner" component={GpaPlannerScreen} options={{ title: t("gpa.plannerTitle") }} />
      </Stack.Navigator>
      <TaskNotificationSync />
    </>
  );
}