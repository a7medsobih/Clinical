// Doctors (admin): a searchable list with View card / Edit / Remove
import { useState } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";
import { FileText, Pencil, Search as SearchIcon, Stethoscope, Trash2, UserPlus } from "lucide-react";

import api, { errorMessage, fileUrl } from "@/services/api";
import { useFetch } from "@/hooks/useFetch";
import { formatMoney, specialtyName } from "@/lib/format";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import PageContainer from "@/components/shared/PageContainer";
import PageHeader from "@/components/shared/PageHeader";
import LoadingState from "@/components/shared/LoadingState";
import ErrorState from "@/components/shared/ErrorState";
import EmptyState from "@/components/shared/EmptyState";
import ConfirmDialog from "@/components/shared/ConfirmDialog";

export default function Doctors() {
  const { t } = useTranslation();
  const { data: doctors, loading, error, reload } = useFetch("/admin/doctors");
  const [query, setQuery] = useState("");
  const [toRemove, setToRemove] = useState(null);
  const [removing, setRemoving] = useState(false);

  async function confirmRemove() {
    setRemoving(true);
    try {
      await api.delete(`/admin/doctors/${toRemove.id}`);
      toast.success(t("admin.doctorRemoved", { name: toRemove.name }));
      setToRemove(null);
      reload();
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setRemoving(false);
    }
  }

  // Search in the browser by name, e-mail or specialty
  const q = query.trim().toLowerCase();
  const shown = (doctors || []).filter((d) =>
    [d.name, d.email, d.doctor.specialty.name].some((text) => text.toLowerCase().includes(q))
  );

  const addButton = (
    <Button asChild>
      <Link to="/admin/doctors/new">
        <UserPlus /> {t("admin.addDoctor")}
      </Link>
    </Button>
  );

  return (
    <PageContainer>
      <PageHeader title={t("admin.doctorsTitle")} subtitle={t("admin.doctorsSubtitle")} action={addButton} />

      <div className="relative mb-4 max-w-md">
        <label htmlFor="q" className="sr-only">
          {t("common.search")}
        </label>
        <SearchIcon className="pointer-events-none absolute top-1/2 start-3 size-4 -translate-y-1/2 text-slate-400" aria-hidden />
        <Input id="q" value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t("admin.searchDoctors")} className="ps-9" />
      </div>

      {loading && <LoadingState />}
      {error && <ErrorState message={error} onRetry={reload} />}

      {!loading && !error && shown.length === 0 && (
        <EmptyState
          icon={Stethoscope}
          title={q ? t("admin.noMatch") : t("admin.noDoctors")}
          description={q ? t("admin.noMatchHint") : t("admin.noDoctorsHint")}
          action={!q && addButton}
        />
      )}

      {!loading && !error && shown.length > 0 && (
        <ul className="space-y-3">
          {shown.map((d) => (
            <li key={d.id} className="flex flex-col gap-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm md:flex-row md:items-center">
              <div className="min-w-0 flex-1">
                <p className="font-bold text-slate-800">
                  {t("common.dr")} {d.name}
                </p>
                <p className="truncate text-sm text-slate-500">
                  {d.email} {d.phone && `· ${d.phone}`}
                </p>
              </div>
              <div className="text-sm md:w-56">
                <p className="font-semibold text-blue-600">{specialtyName(d.doctor.specialty.name)}</p>
                <p className="text-slate-500">
                  {formatMoney(d.doctor.fee)} · {d.doctor.clinic?.address || t("doctor.noClinicYet")}
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <Button asChild variant="ghost">
                  <a href={fileUrl(d.doctor.syndicateCard)} target="_blank" rel="noreferrer">
                    <FileText /> {t("admin.viewCard")}
                  </a>
                </Button>
                <Button asChild variant="outline">
                  <Link to={`/admin/doctors/${d.id}/edit`}>
                    <Pencil /> {t("common.edit")}
                  </Link>
                </Button>
                <Button variant="outline" className="border-red-200 text-red-600 hover:bg-red-50 hover:text-red-700" onClick={() => setToRemove(d)}>
                  <Trash2 /> {t("common.remove")}
                </Button>
              </div>
            </li>
          ))}
        </ul>
      )}

      <ConfirmDialog
        open={Boolean(toRemove)}
        onOpenChange={(open) => !open && setToRemove(null)}
        title={t("admin.removeDoctorTitle")}
        description={toRemove && t("admin.removeDoctorText", { name: toRemove.name })}
        confirmLabel={t("admin.removeDoctorConfirm")}
        loading={removing}
        onConfirm={confirmRemove}
      />
    </PageContainer>
  );
}
