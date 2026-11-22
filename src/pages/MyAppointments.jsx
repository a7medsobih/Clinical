// My appointments (patient): Upcoming / Past tabs, cancel with confirmation,
// rate after a completed visit, and my waiting-list places.
import { useState } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";
import { CalendarPlus, CalendarX2, MapPin, Star } from "lucide-react";

import api, { errorMessage } from "@/services/api";
import { useFetch } from "@/hooks/useFetch";
import { formatDate, formatDateTime, specialtyName, today } from "@/lib/format";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import PageContainer from "@/components/shared/PageContainer";
import PageHeader from "@/components/shared/PageHeader";
import LoadingState from "@/components/shared/LoadingState";
import ErrorState from "@/components/shared/ErrorState";
import EmptyState from "@/components/shared/EmptyState";
import StatusBadge from "@/components/shared/StatusBadge";
import ConfirmDialog from "@/components/shared/ConfirmDialog";
import RateDialog from "@/components/shared/RateDialog";

// One appointment card
function AppointmentCard({ appointment, onCancel, onRate }) {
  const { t } = useTranslation();
  const a = appointment;
  const canCancel = a.status === "confirmed" && a.date >= today();
  const canRate = a.status === "completed" && !a.review;

  return (
    <article className="flex flex-col gap-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:flex-row sm:items-center">
      {/* The date block */}
      <div className="flex shrink-0 flex-col items-center justify-center rounded-lg bg-blue-50 px-4 py-3 text-blue-700 sm:w-28">
        <span className="text-sm font-semibold">{formatDate(a.date)}</span>
      </div>

      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <h3 className="text-lg font-bold text-slate-800">
            {t("common.dr")} {a.doctor.user.name}
          </h3>
          <StatusBadge status={a.status} />
        </div>
        <p className="text-sm font-medium text-blue-600">{specialtyName(a.doctor.specialty.name)}</p>
        <p className="mt-1 text-slate-600">{formatDateTime(a.date, a.time)}</p>
        {a.doctor.clinic && (
          <p className="flex items-center gap-1 text-sm text-slate-500">
            <MapPin className="size-4 shrink-0" aria-hidden /> {a.doctor.clinic.name} – {a.doctor.clinic.address}
          </p>
        )}
        {a.review && (
          <p className="mt-1 flex items-center gap-1 text-sm text-slate-500">
            <Star className="size-4 fill-amber-400 text-amber-400" aria-hidden /> {t("appointments.youRated", { rating: a.review.rating })}
          </p>
        )}
      </div>

      {(canCancel || canRate) && (
        <div className="flex shrink-0 gap-2">
          {canCancel && (
            <Button variant="outline" className="border-red-200 text-red-600 hover:bg-red-50 hover:text-red-700" onClick={() => onCancel(a)}>
              <CalendarX2 /> {t("appointments.cancel")}
            </Button>
          )}
          {canRate && (
            <Button onClick={() => onRate(a)}>
              <Star /> {t("appointments.rate")}
            </Button>
          )}
        </div>
      )}
    </article>
  );
}

export default function MyAppointments() {
  const { t } = useTranslation();
  const { data: appointments, loading, error, reload } = useFetch("/appointments/me");
  const { data: waiting } = useFetch("/waiting-list/me");

  const [toCancel, setToCancel] = useState(null);
  const [cancelling, setCancelling] = useState(false);
  const [toRate, setToRate] = useState(null);

  async function confirmCancel() {
    setCancelling(true);
    try {
      await api.patch(`/appointments/${toCancel.id}/cancel`);
      toast.success(t("appointments.cancelled"));
      setToCancel(null);
      reload();
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setCancelling(false);
    }
  }

  const findDoctorButton = (
    <Button asChild>
      <Link to="/search">
        <CalendarPlus /> {t("appointments.bookNew")}
      </Link>
    </Button>
  );

  // Upcoming = confirmed and not in the past (soonest first). Past = everything else.
  const upcoming = (appointments || [])
    .filter((a) => a.status === "confirmed" && a.date >= today())
    .sort((x, y) => (x.date + x.time).localeCompare(y.date + y.time));
  const past = (appointments || []).filter((a) => !upcoming.includes(a));
  const activeWaiting = (waiting || []).filter((w) => ["waiting", "notified"].includes(w.status) && w.date >= today());

  function renderList(list, emptyTitle) {
    if (list.length === 0) {
      return <EmptyState icon={CalendarPlus} title={emptyTitle} description={t("appointments.emptyHint")} action={findDoctorButton} />;
    }
    return (
      <div className="space-y-3">
        {list.map((a) => (
          <AppointmentCard key={a.id} appointment={a} onCancel={setToCancel} onRate={setToRate} />
        ))}
      </div>
    );
  }

  return (
    <PageContainer>
      <PageHeader title={t("appointments.title")} subtitle={t("appointments.subtitle")} action={findDoctorButton} />

      {/* Waiting lists */}
      {activeWaiting.length > 0 && (
        <div className="mb-6 rounded-xl border border-purple-200 bg-purple-50 p-5">
          <h2 className="mb-3 font-bold text-purple-900">{t("waiting.myTitle")}</h2>
          <ul className="space-y-2">
            {activeWaiting.map((w) => (
              <li key={w.id} className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-white p-3">
                <span className="text-slate-700">
                  {t("common.dr")} {w.doctor.user.name} · {formatDate(w.date)} · {t("waiting.number", { position: w.position })}
                </span>
                {w.status === "notified" ? (
                  <Button asChild size="sm" className="h-10">
                    <Link to={`/doctors/${w.doctorId}?date=${w.date}`}>{t("waiting.bookNow")}</Link>
                  </Button>
                ) : (
                  <StatusBadge status="waiting" />
                )}
              </li>
            ))}
          </ul>
        </div>
      )}

      {loading && <LoadingState />}
      {error && <ErrorState message={error} onRetry={reload} />}

      {!loading && !error && (
        <Tabs defaultValue="upcoming">
          <TabsList className="mb-4 h-11">
            <TabsTrigger value="upcoming" className="px-5">
              {t("appointments.upcoming")} ({upcoming.length})
            </TabsTrigger>
            <TabsTrigger value="past" className="px-5">
              {t("appointments.past")} ({past.length})
            </TabsTrigger>
          </TabsList>
          <TabsContent value="upcoming">{renderList(upcoming, t("appointments.noUpcoming"))}</TabsContent>
          <TabsContent value="past">{renderList(past, t("appointments.noPast"))}</TabsContent>
        </Tabs>
      )}

      <ConfirmDialog
        open={Boolean(toCancel)}
        onOpenChange={(open) => !open && setToCancel(null)}
        title={t("appointments.cancelTitle")}
        description={toCancel && t("appointments.cancelText", { name: toCancel.doctor.user.name, when: formatDateTime(toCancel.date, toCancel.time) })}
        confirmLabel={t("appointments.cancelConfirm")}
        loading={cancelling}
        onConfirm={confirmCancel}
      />

      <RateDialog appointment={toRate} onClose={() => setToRate(null)} onRated={reload} />
    </PageContainer>
  );
}
