// A patient's details and medical history (for doctors only).
// The server answers 403 if this patient never had an appointment with this doctor.
import { useTranslation } from "react-i18next";
import { FileHeart } from "lucide-react";

import { useFetch } from "@/hooks/useFetch";
import { formatDateWithYear } from "@/lib/format";
import LoadingState from "./LoadingState";
import ErrorState from "./ErrorState";
import EmptyState from "./EmptyState";
import VisitTimeline from "./VisitTimeline";

export default function PatientHistory({ patientId }) {
  const { t } = useTranslation();
  const { data, loading, error, reload } = useFetch(`/patients/${patientId}/history`);

  if (loading) return <LoadingState />;
  if (error) return <ErrorState message={error} onRetry={reload} />;

  const { patient, visits } = data;

  return (
    <div className="space-y-5">
      <dl className="grid grid-cols-2 gap-3 rounded-xl bg-slate-50 p-4 text-sm">
        <div>
          <dt className="text-slate-500">{t("auth.phone")}</dt>
          <dd className="font-semibold text-slate-800">{patient.user.phone || "—"}</dd>
        </div>
        <div>
          <dt className="text-slate-500">{t("auth.dateOfBirth")}</dt>
          <dd className="font-semibold text-slate-800">{patient.dateOfBirth ? formatDateWithYear(patient.dateOfBirth) : "—"}</dd>
        </div>
        <div>
          <dt className="text-slate-500">{t("auth.gender")}</dt>
          <dd className="font-semibold text-slate-800">{patient.gender ? t(`auth.${patient.gender}`) : "—"}</dd>
        </div>
        <div>
          <dt className="text-slate-500">{t("history.visits")}</dt>
          <dd className="font-semibold text-slate-800">{visits.length}</dd>
        </div>
      </dl>

      {visits.length === 0 ? (
        <EmptyState icon={FileHeart} title={t("history.empty")} description={t("history.emptyHint")} />
      ) : (
        <VisitTimeline visits={visits} />
      )}
    </div>
  );
}
