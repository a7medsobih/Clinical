// Switches between English and Arabic
import { useTranslation } from "react-i18next";
import { Languages } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function LanguageToggle({ className }) {
  const { i18n } = useTranslation();
  const isArabic = i18n.language === "ar";

  return (
    <Button
      variant="ghost"
      className={className}
      onClick={() => i18n.changeLanguage(isArabic ? "en" : "ar")}
      aria-label={isArabic ? "Switch to English" : "التبديل إلى العربية"}
    >
      <Languages />
      {isArabic ? "English" : "العربية"}
    </Button>
  );
}
