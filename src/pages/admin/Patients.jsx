// Patients (admin): a searchable list with Block / Unblock behind a confirmation
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";
import { Ban, Search as SearchIcon, ShieldCheck, Users } from "lucide-react";

import api, { errorMessage } from "@/services/api";
import { useFetch } from "@/hooks/useFetch";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import PageContainer from "@/components/shared/PageContainer";
import PageHeader from "@/components/shared/PageHeader";
import LoadingState from "@/components/shared/LoadingState";
import ErrorState from "@/components/shared/ErrorState";
import EmptyState from "@/components/shared/EmptyState";
import StatusBadge from "@/components/shared/StatusBadge";
import ConfirmDialog from "@/components/shared/ConfirmDialog";

export default function Patients() {
  const { t } = useTranslation();
  const { data: patients, loading, error, reload } = useFetch("/admin/patients");
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState(null);
  const [saving, setSaving] = useState(false);

  async function confirmToggle() {
    setSaving(true);
    try {
      const res = await api.patch(`/admin/patients/${selected.id}/block`);
      const blocked = res.data.data.status === "blocked";
      toast.success(blocked ? t("admin.patientBlocked", { name: selected.name }) : t("admin.patientUnblocked", { name: selected.name }));
      setSelected(null);
      reload();
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  const q = query.trim().toLowerCase();
  const shown = (patients || []).filter((p) => [p.name, p.email, p.phone || ""].some((text) => text.toLowerCase().includes(q)));
  const isBlocking = selected?.status === "active";

  return (
    <PageContainer>
      <PageHeader title={t("admin.patientsTitle")} subtitle={t("admin.patientsSubtitle")} />

      <div className="relative mb-4 max-w-md">
        <label htmlFor="q" className="sr-only">
          {t("common.search")}
        </label>
        <SearchIcon className="pointer-events-none absolute top-1/2 start-3 size-4 -translate-y-1/2 text-slate-400" aria-hidden />
        <Input id="q" value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t("admin.searchPatients")} className="ps-9" />
      </div>

      {loading && <LoadingState />}
      {error && <ErrorState message={error} onRetry={reload} />}

      {!loading && !error && shown.length === 0 && (
        <EmptyState icon={Users} title={q ? t("admin.noMatch") : t("admin.noPatients")} description={q ? t("admin.noMatchHint") : undefined} />
      )}

      {!loading && !error && shown.length > 0 && (
        <ul className="space-y-3">
          {shown.map((p) => (
            <li key={p.id} className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm md:flex-row md:items-center">
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="font-bold text-slate-800">{p.name}</p>
                  <StatusBadge status={p.status} />
                </div>
                <p className="truncate text-sm text-slate-500">
                  {p.email} {p.phone && `· ${p.phone}`}
                </p>
              </div>
              <p className="text-sm text-slate-500 md:w-40">{t("admin.appointmentsCount", { count: p.patient?._count.appointments || 0 })}</p>
              {p.status === "active" ? (
                <Button variant="outline" className="border-red-200 text-red-600 hover:bg-red-50 hover:text-red-700" onClick={() => setSelected(p)}>
                  <Ban /> {t("admin.block")}
                </Button>
              ) : (
                <Button variant="outline" onClick={() => setSelected(p)}>
                  <ShieldCheck /> {t("admin.unblock")}
                </Button>
              )}
            </li>
          ))}
        </ul>
      )}

      <ConfirmDialog
        open={Boolean(selected)}
        onOpenChange={(open) => !open && setSelected(null)}
        title={isBlocking ? t("admin.blockTitle") : t("admin.unblockTitle")}
        description={selected && (isBlocking ? t("admin.blockText", { name: selected.name }) : t("admin.unblockText", { name: selected.name }))}
        confirmLabel={isBlocking ? t("admin.block") : t("admin.unblock")}
        danger={isBlocking}
        loading={saving}
        onConfirm={confirmToggle}
      />
    </PageContainer>
  );
}
