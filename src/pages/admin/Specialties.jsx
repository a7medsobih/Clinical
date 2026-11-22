// Specialties (admin): add a specialty, or delete one that no doctor uses
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";
import { Layers, Plus, Trash2 } from "lucide-react";

import api, { errorMessage } from "@/services/api";
import { useFetch } from "@/hooks/useFetch";
import { specialtyName } from "@/lib/format";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import PageContainer from "@/components/shared/PageContainer";
import PageHeader from "@/components/shared/PageHeader";
import LoadingState from "@/components/shared/LoadingState";
import ErrorState from "@/components/shared/ErrorState";
import EmptyState from "@/components/shared/EmptyState";
import FormField from "@/components/shared/FormField";
import ConfirmDialog from "@/components/shared/ConfirmDialog";

export default function Specialties() {
  const { t } = useTranslation();
  const { data: specialties, loading, error, reload } = useFetch("/specialties");
  const [name, setName] = useState("");
  const [nameError, setNameError] = useState("");
  const [adding, setAdding] = useState(false);
  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  async function addSpecialty(event) {
    event.preventDefault();
    if (!name.trim()) {
      setNameError(t("errors.specialtyNameRequired"));
      return;
    }
    setAdding(true);
    try {
      await api.post("/specialties", { name: name.trim() });
      toast.success(t("admin.specialtyAdded", { name: name.trim() }));
      setName("");
      setNameError("");
      reload();
    } catch (err) {
      setNameError(errorMessage(err));
    } finally {
      setAdding(false);
    }
  }

  async function confirmDelete() {
    setDeleting(true);
    try {
      await api.delete(`/specialties/${toDelete.id}`);
      toast.success(t("admin.specialtyDeleted"));
      setToDelete(null);
      reload();
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setDeleting(false);
    }
  }

  return (
    <PageContainer className="max-w-3xl">
      <PageHeader title={t("admin.specialtiesTitle")} subtitle={t("admin.specialtiesSubtitle")} />

      <form onSubmit={addSpecialty} noValidate className="mb-6 flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:flex-row sm:items-start">
        <FormField label={t("admin.newSpecialty")} id="specialty-name" error={nameError} className="flex-1">
          <Input id="specialty-name" value={name} onChange={(e) => setName(e.target.value)} placeholder={t("admin.specialtyPlaceholder")} />
        </FormField>
        <Button type="submit" loading={adding} className="sm:mt-[30px]">
          {!adding && <Plus />} {t("admin.add")}
        </Button>
      </form>

      {loading && <LoadingState />}
      {error && <ErrorState message={error} onRetry={reload} />}
      {!loading && !error && specialties?.length === 0 && <EmptyState icon={Layers} title={t("admin.noSpecialties")} />}

      {!loading && !error && specialties?.length > 0 && (
        <ul className="divide-y divide-slate-100 rounded-xl border border-slate-200 bg-white shadow-sm">
          {specialties.map((s) => (
            <li key={s.id} className="flex items-center justify-between gap-3 p-4">
              <div>
                <p className="font-semibold text-slate-800">{specialtyName(s.name)}</p>
                <p className="text-sm text-slate-500">{t("admin.doctorsCount", { count: s._count.doctors })}</p>
              </div>
              <Button
                variant="ghost"
                className="text-red-600 hover:bg-red-50 hover:text-red-700"
                disabled={s._count.doctors > 0}
                title={s._count.doctors > 0 ? t("admin.specialtyInUse") : undefined}
                onClick={() => setToDelete(s)}
              >
                <Trash2 /> {t("common.delete")}
              </Button>
            </li>
          ))}
        </ul>
      )}

      <ConfirmDialog
        open={Boolean(toDelete)}
        onOpenChange={(open) => !open && setToDelete(null)}
        title={t("admin.deleteSpecialtyTitle")}
        description={toDelete && t("admin.deleteSpecialtyText", { name: specialtyName(toDelete.name) })}
        confirmLabel={t("common.delete")}
        loading={deleting}
        onConfirm={confirmDelete}
      />
    </PageContainer>
  );
}
