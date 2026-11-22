// i18next setup: English and Arabic.
// The words live in public/locales/en/translation.json and public/locales/ar/translation.json
// Use in a component: const { t } = useTranslation();  then  t("nav.home")
import i18n from "i18next";
import LanguageDetector from "i18next-browser-languagedetector";
import HttpApi from "i18next-http-backend";
import { initReactI18next } from "react-i18next";

i18n
  .use(initReactI18next)
  .use(LanguageDetector)
  .use(HttpApi)
  .init({
    fallbackLng: "en",
    supportedLngs: ["en", "ar"],
    load: "languageOnly", // "ar-EG" -> "ar"
    detection: {
      order: ["localStorage", "navigator"],
      caches: ["localStorage"], // remember the chosen language
    },
    backend: {
      loadPath: "/locales/{{lng}}/translation.json",
    },
    interpolation: {
      escapeValue: false,
    },
  });

export default i18n;
