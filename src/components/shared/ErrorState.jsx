// Shown when loading failed: a clear message and a retry button
import { useTranslation } from "react-i18next";
import { AlertTriangle, RefreshCcw } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function ErrorState({ message, onRetry }) {
  const { t } = useTranslation();

  return (
    <div className="flex flex-col items-center gap-3 rounded-xl border border-red-200 bg-red-50 px-5 py-10 text-center">
      <AlertTriangle className="size-8 text-red-600" aria-hidden />
      <p className="font-semibold text-slate-800">{t("errors.loadFailed")}</p>
      {message && <p className="text-sm text-slate-600">{message}</p>}
      {onRetry && (
        <Button variant="outline" onClick={onRetry}>
          <RefreshCcw /> {t("common.retry")}
        </Button>
      )}
    </div>
  );
}
