
// import React from "react";
// import { StatusBar } from "expo-status-bar";
// import { SafeAreaProvider } from "react-native-safe-area-context";
// import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
// import "./src/i18n";
// import RootNavigator from "./src/navigation/RootNavigator";

// const queryClient = new QueryClient();

// export default function App() {
//   return (
//     <SafeAreaProvider>
//       <QueryClientProvider client={queryClient}>
//         <StatusBar style="auto" />
//         <RootNavigator />
//       </QueryClientProvider>
//     </SafeAreaProvider>
//   );
// }
import React from "react";
import { StatusBar } from "expo-status-bar";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { QueryClientProvider } from "@tanstack/react-query";
import "./src/i18n";
import { queryClient } from "./src/config/queryClient";
import ErrorBoundary from "./src/components/common/ErrorBoundary";
import OfflineBanner from "./src/components/common/OfflineBanner";
import RootNavigator from "./src/navigation/RootNavigator";
import { useTheme } from "./src/theme/useTheme";

export default function App() {
  const { isDark } = useTheme();

  return (
    <SafeAreaProvider>
      <QueryClientProvider client={queryClient}>
        <StatusBar style={isDark ? "light" : "dark"} />
        <ErrorBoundary>
          <RootNavigator />
        </ErrorBoundary>
        <OfflineBanner />
      </QueryClientProvider>
    </SafeAreaProvider>
  );
}