import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import { getLocales } from "expo-localization";
import en from "./en.json";
import am from "./am.json";

const deviceLang = getLocales()[0]?.languageCode === "am" ? "am" : "en";

i18n.use(initReactI18next).init({
  resources: { en: { translation: en }, am: { translation: am } },
  lng: deviceLang,
  fallbackLng: "en",
  interpolation: { escapeValue: false },
});

export default i18n;