// Doctor dashboard (home page after login): the day's counters and the list in time order.
// Each patient has "Open history" and "Write diagnosis".
import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";
import { CalendarDays, CheckCircle2, ClipboardList, FileClock, History, PenLine, Phone, UserX } from "lucide-react";

import api, { errorMessage } from "@/services/api";
import { useAuth } from "@/context/AuthContext";
import { useFetch } from "@/hooks/useFetch";
import { addDays, formatLongDate, formatTime, today } from "@/lib/format";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import PageContainer from "@/components/shared/PageContainer";
import PageHeader from "@/components/shared/PageHeader";
import LoadingState from "@/components/shared/LoadingState";
import ErrorState from "@/components/shared/ErrorState";
import EmptyState from "@/components/shared/EmptyState";
import StatCard from "@/components/shared/StatCard";
import StatusBadge from "@/components/shared/StatusBadge";
import ConfirmDialog from "@/components/shared/ConfirmDialog";
import PatientHistorySheet from "@/components/shared/PatientHistorySheet";

export default function Dashboard() {
  const { t } = useTranslation();
  const { user } = useAuth();
  const [params, setParams] = useSearchParams();
  const date = params.get("date") || today();
  const { data: appointments, loading, error, reload } = useFetch(`/doctors/me/appointments?date=${date}`);

  const [historyOf, setHistoryOf] = useState(null); // { id, name }
  const [noShow, setNoShow] = useState(null);
  const [saving, setSaving] = useState(false);

  const setDate = (newDate) => setParams(newDate === today() ? {} : { date: newDate });

  async function confirmNoShow() {
    setSaving(true);
    try {
      await api.patch(`/appointments/${noShow.id}/status`, { status: "no_show" });
      toast.success(t("dashboard.markedNoShow"));
      setNoShow(null);
      reload();
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  const list = appointments || [];
  const active = list.filter((a) => a.status !== "cancelled");
  const count = (status) => list.filter((a) => a.status === status).length;
  const isToday = date === today();
  const setupMissing = !user.doctor?.clinic || user.doctor?.schedules.length === 0;

  return (
    <PageContainer>
      <PageHeader
        title={isToday ? t("dashboard.title", { name: user.name.split(" ")[0] }) : formatLongDate(date)}
        subtitle={isToday ? formatLongDate(date) : t("dashboard.otherDay")}
      />

      {/* A new doctor must add his clinic and working hours first */}
      {setupMissing && (
        <div className="mb-6 flex flex-col gap-3 rounded-xl border border-amber-200 bg-amber-50 p-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="font-semibold text-amber-900">{t("dashboard.setupTitle")}</p>
            <p className="text-sm text-amber-800">{t("dashboard.setupText")}</p>
          </div>
          <div className="flex gap-2">
            <Button asChild variant="outline" className="bg-white">
              <Link to="/doctor/clinic">{t("nav.clinic")}</Link>
            </Button>
            <Button asChild>
              <Link to="/doctor/schedule">{t("nav.schedule")}</Link>
            </Button>
          </div>
        </div>
      )}

      {/* Day picker */}
      <div className="mb-6 flex flex-wrap items-center gap-2">
        <Button variant="outline" onClick={() => setDate(addDays(date, -1))}>
          {t("dashboard.previousDay")}
        </Button>
        <Button variant={isToday ? "default" : "outline"} onClick={() => setDate(today())}>
          {t("dashboard.today")}
        </Button>
        <Button variant="outline" onClick={() => setDate(addDays(date, 1))}>
          {t("dashboard.nextDay")}
        </Button>
        <label htmlFor="day" className="sr-only">
          {t("dashboard.chooseDay")}
        </label>
        <Input id="day" type="date" value={date} onChange={(e) => e.target.value && setDate(e.target.value)} className="w-auto" />
      </div>

      {/* Counters */}
      <div className="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard icon={CalendarDays} label={t("dashboard.total")} value={active.length} />
        <StatCard icon={FileClock} label={t("dashboard.waiting")} value={count("confirmed")} tone="purple" />
        <StatCard icon={CheckCircle2} label={t("dashboard.done")} value={count("completed")} tone="green" />
        <StatCard icon={UserX} label={t("dashboard.noShow")} value={count("no_show")} tone="amber" />
      </div>

      {/* The list */}
      {loading && <LoadingState />}
      {error && <ErrorState message={error} onRetry={reload} />}
      {!loading && !error && list.length === 0 && (
        <EmptyState icon={ClipboardList} title={t("dashboard.empty")} description={t("dashboard.emptyHint")} />
      )}

      {!loading && !error && list.length > 0 && (
        <ul className="space-y-3">
          {list.map((a) => (
            <li
              key={a.id}
              className="flex flex-col gap-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm md:flex-row md:items-center"
            >
              <div className="flex items-center gap-4 md:w-64">
                <span className="w-20 shrink-0 rounded-lg bg-blue-50 py-2 text-center font-bold text-blue-700">{formatTime(a.time)}</span>
                <div className="min-w-0">
                  <p className="truncate font-bold text-slate-800">{a.patient.user.name}</p>
                  {a.patient.user.phone && (
                    <a href={`tel:${a.patient.user.phone}`} className="flex items-center gap-1 text-sm text-slate-500 hover:text-blue-600">
                      <Phone className="size-3.5" aria-hidden /> {a.patient.user.phone}
                    </a>
                  )}
                </div>
              </div>

              <div className="md:flex-1">
                <StatusBadge status={a.status} />
              </div>

              <div className="flex flex-wrap gap-2">
                <Button variant="outline" onClick={() => setHistoryOf({ id: a.patientId, name: a.patient.user.name })}>
                  <History /> {t("dashboard.openHistory")}
                </Button>
                {a.status === "confirmed" && !a.diagnosis && (
                  <>
                    <Button asChild>
                      <Link to={`/doctor/diagnosis/${a.id}?date=${a.date}`}>
                        <PenLine /> {t("dashboard.writeDiagnosis")}
                      </Link>
                    </Button>
                    <Button variant="ghost" className="text-amber-700 hover:bg-amber-50" onClick={() => setNoShow(a)}>
                      {t("dashboard.markNoShow")}
                    </Button>
                  </>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}

      <PatientHistorySheet patientId={historyOf?.id} patientName={historyOf?.name} onClose={() => setHistoryOf(null)} />

      <ConfirmDialog
        open={Boolean(noShow)}
        onOpenChange={(open) => !open && setNoShow(null)}
        title={t("dashboard.noShowTitle")}
        description={noShow && t("dashboard.noShowText", { name: noShow.patient.user.name, time: formatTime(noShow.time) })}
        confirmLabel={t("dashboard.markNoShow")}
        loading={saving}
        onConfirm={confirmNoShow}
      />
    </PageContainer>
  );
}
