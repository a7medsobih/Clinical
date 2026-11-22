import { useEffect } from "react";
import { RouterProvider } from "react-router-dom";
import { useTranslation } from "react-i18next";

import router from "./routes/router.jsx";
import { AuthProvider } from "./context/AuthContext.jsx";

export default function App() {
  const { i18n } = useTranslation();

  // Arabic is written right-to-left: change the page direction with the language
  useEffect(() => {
    document.documentElement.dir = i18n.language === "ar" ? "rtl" : "ltr";
    document.documentElement.lang = i18n.language;
  }, [i18n.language]);

  return (
    <AuthProvider>
      <RouterProvider router={router} />
    </AuthProvider>
  );
}
