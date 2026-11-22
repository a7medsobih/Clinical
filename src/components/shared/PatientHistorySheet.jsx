// A side panel with a patient's medical history (opened from the doctor dashboard)
import { useTranslation } from "react-i18next";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import PatientHistory from "./PatientHistory";

export default function PatientHistorySheet({ patientId, patientName, onClose }) {
  const { t } = useTranslation();

  return (
    <Sheet open={Boolean(patientId)} onOpenChange={(open) => !open && onClose()}>
      <SheetContent className="w-full overflow-y-auto sm:max-w-xl">
        <SheetHeader>
          <SheetTitle className="text-xl">{patientName}</SheetTitle>
          <SheetDescription>{t("history.subtitle")}</SheetDescription>
        </SheetHeader>
        <div className="px-4 pb-6">{patientId && <PatientHistory patientId={patientId} />}</div>
      </SheetContent>
    </Sheet>
  );
}
