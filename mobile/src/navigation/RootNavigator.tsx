// // import React, { useEffect } from "react";
// // import { useColorScheme } from "react-native";
// // import { DarkTheme, DefaultTheme, NavigationContainer } from "@react-navigation/native";
// // import { useAuthStore } from "../store/authStore";
// // import Loader from "../components/common/Loader";
// // import AuthStack from "./AuthStack";
// // import MainTabs from "./MainTabs";
// // import { authApi } from "../api/auth.api";
// // export default function RootNavigator() {
// //   const scheme = useColorScheme();
// //   const { accessToken, hydrated, hydrate } = useAuthStore();
// // const user = useAuthStore((s) => s.user);
// // const setUser = useAuthStore((s) => s.setUser);
// //   useEffect(() => {
// //     hydrate();
// //   }, [hydrate]);
// // useEffect(() => {
// //   if (!hydrated || !accessToken) return;
// //   authApi.me().then(setUser).catch(() => {});
// // }, [hydrated, accessToken ? "yes" : "no"]);
// //   if (!hydrated) return <Loader />;

// //   return (
// //     <NavigationContainer theme={scheme === "dark" ? DarkTheme : DefaultTheme}>
// //       {accessToken ? <MainTabs /> : <AuthStack />}
// //     </NavigationContainer>
// //   );
// // }
// import React, { useEffect, useMemo } from "react";
// import { DarkTheme, DefaultTheme, NavigationContainer } from "@react-navigation/native";
// import { authApi } from "../api/auth.api";
// import Loader from "../components/common/Loader";
// import { useAuthStore } from "../store/authStore";
// import { useSettingsStore } from "../store/settingsStore";
// import { useTheme } from "../theme/useTheme";
// import AuthStack from "./AuthStack";
// import MainTabs from "./MainTabs";

// export default function RootNavigator() {
//   const { isDark, colors } = useTheme();
//   const { accessToken, hydrated, hydrate } = useAuthStore();
//   const setUser = useAuthStore((s) => s.setUser);
//   const settingsHydrated = useSettingsStore((s) => s.hydrated);
//   const hydrateSettings = useSettingsStore((s) => s.hydrate);

//   useEffect(() => {
//     hydrate();
//     hydrateSettings();
//   }, [hydrate, hydrateSettings]);

//   // after the saved session loads, the app opens instantly; in the background we refresh the profile.
//   // if the server rejects the session, the API client logs the user out automatically.
//   useEffect(() => {
//     if (!hydrated || !accessToken) return;
//     authApi.me().then(setUser).catch(() => {});
//   }, [hydrated, accessToken ? "yes" : "no"]); // eslint-disable-line react-hooks/exhaustive-deps

//   // headers, tab bar and cards follow the app's own palette
//   const navTheme = useMemo(() => {
//     const base = isDark ? DarkTheme : DefaultTheme;
//     return {
//       ...base,
//       colors: {
//         ...base.colors,
//         primary: colors.primary,
//         background: colors.background,
//         card: colors.card,
//         text: colors.text,
//         border: colors.border,
//       },
//     };
//   }, [isDark, colors]);

//   if (!hydrated || !settingsHydrated) return <Loader />;

//   return (
//     <NavigationContainer theme={navTheme}>{accessToken ? <MainTabs /> : <AuthStack />}</NavigationContainer>
//   );
// }
import React, { useEffect, useMemo, useRef, useState } from "react";
import * as Notifications from "expo-notifications";
import { DarkTheme, DefaultTheme, NavigationContainer } from "@react-navigation/native";
import { authApi } from "../api/auth.api";
import Loader from "../components/common/Loader";
import { useAuthStore } from "../store/authStore";
import { useSettingsStore } from "../store/settingsStore";
import { useTheme } from "../theme/useTheme";
import AuthStack from "./AuthStack";
import MainTabs from "./MainTabs";
import { navigationRef } from "./navigationRef";
import "../services/notifications"; // sets the foreground notification handler

export default function RootNavigator() {
  const { isDark, colors } = useTheme();
  const { accessToken, hydrated, hydrate } = useAuthStore();
  const setUser = useAuthStore((s) => s.setUser);
  const settingsHydrated = useSettingsStore((s) => s.hydrated);
  const hydrateSettings = useSettingsStore((s) => s.hydrate);

  const [navReady, setNavReady] = useState(false);
  const lastResponse = Notifications.useLastNotificationResponse();
  const handled = useRef<string | null>(null);

  useEffect(() => {
    hydrate();
    hydrateSettings();
  }, [hydrate, hydrateSettings]);

  // after the saved session loads, the app opens instantly; in the background we refresh the profile.
  useEffect(() => {
    if (!hydrated || !accessToken) return;
    authApi.me().then(setUser).catch(() => {});
  }, [hydrated, accessToken ? "yes" : "no"]); // eslint-disable-line react-hooks/exhaustive-deps

  // the user tapped a reminder: open that day in the Schedule and clear the notification
  useEffect(() => {
    if (!lastResponse || !navReady || !accessToken) return;

    const request = lastResponse.notification.request;
    const key = `${request.identifier}:${lastResponse.notification.date}`;
    if (handled.current === key) return;
    handled.current = key;

    const data = request.content.data as { type?: string; scheduleId?: string; date?: string } | undefined;
    if (data?.type !== "schedule") return;

    (navigationRef as any).navigate("Home", {
      screen: "Schedule",
      params: { date: data.date, highlightId: data.scheduleId },
      initial: false,
    });
    Notifications.dismissNotificationAsync(request.identifier).catch(() => {});
  }, [lastResponse, navReady, accessToken]);

  const navTheme = useMemo(() => {
    const base = isDark ? DarkTheme : DefaultTheme;
    return {
      ...base,
      colors: {
        ...base.colors,
        primary: colors.primary,
        background: colors.background,
        card: colors.card,
        text: colors.text,
        border: colors.border,
      },
    };
  }, [isDark, colors]);

  if (!hydrated || !settingsHydrated) return <Loader />;

  return (
    <NavigationContainer ref={navigationRef} theme={navTheme} onReady={() => setNavReady(true)}>
      {accessToken ? <MainTabs /> : <AuthStack />}
    </NavigationContainer>
  );
}