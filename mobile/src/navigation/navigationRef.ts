import { createNavigationContainerRef } from "@react-navigation/native";

// lets code outside of screens (the notification handler) navigate
export const navigationRef = createNavigationContainerRef<any>();