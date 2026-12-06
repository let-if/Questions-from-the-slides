// // // import React from "react";
// // // import { createNativeStackNavigator } from "@react-navigation/native-stack";
// // // import { useTranslation } from "react-i18next";
// // // import LibraryScreen from "../screens/document/LibraryScreen";
// // // import UploadScreen from "../screens/document/UploadScreen";
// // // import DocumentDetailScreen from "../screens/document/DocumentDetailScreen";
// // // import type { DocumentStackParamList } from "./types";

// // // const Stack = createNativeStackNavigator<DocumentStackParamList>();

// // // export default function DocumentStack() {
// // //   const { t } = useTranslation();
// // //   return (
// // //     <Stack.Navigator>
// // //       <Stack.Screen name="LibraryList" component={LibraryScreen} options={{ title: t("tabs.library") }} />
// // //       <Stack.Screen name="Upload" component={UploadScreen} options={{ title: t("home.upload") }} />
// // //       <Stack.Screen name="DocumentDetail" component={DocumentDetailScreen} options={{ title: "" }} />
// // //     </Stack.Navigator>
// // //   );
// // // }
// // import React from "react";
// // import { createNativeStackNavigator } from "@react-navigation/native-stack";
// // import { useTranslation } from "react-i18next";
// // import LibraryScreen from "../screens/document/LibraryScreen";
// // import UploadScreen from "../screens/document/UploadScreen";
// // import DocumentDetailScreen from "../screens/document/DocumentDetailScreen";
// // import QuizScreen from "../screens/quiz/QuizScreen";
// // import ResultScreen from "../screens/quiz/ResultScreen";
// // import ReviewAnswersScreen from "../screens/quiz/ReviewAnswersScreen";
// // import type { DocumentStackParamList } from "./types";

// // const Stack = createNativeStackNavigator<DocumentStackParamList>();

// // export default function DocumentStack() {
// //   const { t } = useTranslation();
// //   return (
// //     <Stack.Navigator>
// //       <Stack.Screen name="LibraryList" component={LibraryScreen} options={{ title: t("tabs.library") }} />
// //       <Stack.Screen name="Upload" component={UploadScreen} options={{ title: t("home.upload") }} />
// //       <Stack.Screen name="DocumentDetail" component={DocumentDetailScreen} options={{ title: "" }} />
// //       <Stack.Screen name="Quiz" component={QuizScreen} options={{ title: t("quiz.title") }} />
// //       <Stack.Screen
// //         name="QuizResult"
// //         component={ResultScreen}
// //         options={{ title: t("quiz.result"), headerBackVisible: false, gestureEnabled: false }}
// //       />
// //       <Stack.Screen name="ReviewAnswers" component={ReviewAnswersScreen} options={{ title: t("quiz.review") }} />
// //     </Stack.Navigator>
// //   );
// // }
// import React from "react";
// import { createNativeStackNavigator } from "@react-navigation/native-stack";
// import { useTranslation } from "react-i18next";
// import LibraryScreen from "../screens/document/LibraryScreen";
// import UploadScreen from "../screens/document/UploadScreen";
// import DocumentDetailScreen from "../screens/document/DocumentDetailScreen";
// import QuizScreen from "../screens/quiz/QuizScreen";
// import ResultScreen from "../screens/quiz/ResultScreen";
// import ReviewAnswersScreen from "../screens/quiz/ReviewAnswersScreen";
// import FlashcardsScreen from "../screens/flashcards/FlashcardsScreen";
// import type { DocumentStackParamList } from "./types";

// const Stack = createNativeStackNavigator<DocumentStackParamList>();

// export default function DocumentStack() {
//   const { t } = useTranslation();
//   return (
//     <Stack.Navigator>
//       <Stack.Screen name="LibraryList" component={LibraryScreen} options={{ title: t("tabs.library") }} />
//       <Stack.Screen name="Upload" component={UploadScreen} options={{ title: t("home.upload") }} />
//       <Stack.Screen name="DocumentDetail" component={DocumentDetailScreen} options={{ title: "" }} />
//       <Stack.Screen name="Quiz" component={QuizScreen} options={{ title: t("quiz.title") }} />
//       <Stack.Screen
//         name="QuizResult"
//         component={ResultScreen}
//         options={{ title: t("quiz.result"), headerBackVisible: false, gestureEnabled: false }}
//       />
//       <Stack.Screen name="ReviewAnswers" component={ReviewAnswersScreen} options={{ title: t("quiz.review") }} />
//       <Stack.Screen name="Flashcards" component={FlashcardsScreen} options={{ title: t("flashcards.title") }} />
//     </Stack.Navigator>
//   );
// }
import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { useTranslation } from "react-i18next";
import LibraryScreen from "../screens/document/LibraryScreen";
import UploadScreen from "../screens/document/UploadScreen";
import DocumentDetailScreen from "../screens/document/DocumentDetailScreen";
import QuizScreen from "../screens/quiz/QuizScreen";
import ResultScreen from "../screens/quiz/ResultScreen";
import ReviewAnswersScreen from "../screens/quiz/ReviewAnswersScreen";
import FlashcardsScreen from "../screens/flashcards/FlashcardsScreen";
import { useTheme } from "../theme/useTheme";
import type { DocumentStackParamList } from "./types";

const Stack = createNativeStackNavigator<DocumentStackParamList>();

export default function DocumentStack() {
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
      <Stack.Screen name="LibraryList" component={LibraryScreen} options={{ title: t("tabs.library") }} />
      <Stack.Screen name="Upload" component={UploadScreen} options={{ title: t("home.upload") }} />
      <Stack.Screen name="DocumentDetail" component={DocumentDetailScreen} options={{ title: "" }} />
      <Stack.Screen name="Quiz" component={QuizScreen} options={{ title: t("quiz.title") }} />
      <Stack.Screen
        name="QuizResult"
        component={ResultScreen}
        options={{ title: t("quiz.result"), headerBackVisible: false, gestureEnabled: false }}
      />
      <Stack.Screen name="ReviewAnswers" component={ReviewAnswersScreen} options={{ title: t("quiz.review") }} />
      <Stack.Screen name="Flashcards" component={FlashcardsScreen} options={{ title: t("flashcards.title") }} />
    </Stack.Navigator>
  );
}