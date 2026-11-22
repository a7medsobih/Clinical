// Admin home: statistics cards and quick links
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { CalendarCheck, CalendarDays, Layers, Stethoscope, UserPlus, UserRoundX, Users } from "lucide-react";

import { useFetch } from "@/hooks/useFetch";
import { Button } from "@/components/ui/button";
import PageContainer from "@/components/shared/PageContainer";
import PageHeader from "@/components/shared/PageHeader";
import LoadingState from "@/components/shared/LoadingState";
import ErrorState from "@/components/shared/ErrorState";
import StatCard from "@/components/shared/StatCard";
import StatusBadge from "@/components/shared/StatusBadge";

export default function Stats() {
  const { t } = useTranslation();
  const { data: stats, loading, error, reload } = useFetch("/admin/stats");

  const addDoctorButton = (
    <Button asChild size="lg">
      <Link to="/admin/doctors/new">
        <UserPlus /> {t("admin.addDoctor")}
      </Link>
    </Button>
  );

  return (
    <PageContainer>
      <PageHeader title={t("admin.statsTitle")} subtitle={t("admin.statsSubtitle")} action={addDoctorButton} />

      {loading && <LoadingState />}
      {error && <ErrorState message={error} onRetry={reload} />}

      {stats && (
        <>
          <div className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <StatCard icon={Stethoscope} label={t("admin.doctors")} value={stats.doctors} />
            <StatCard icon={Users} label={t("admin.patients")} value={stats.patients} tone="green" />
            <StatCard icon={CalendarDays} label={t("admin.todayAppointments")} value={stats.todayAppointments} tone="purple" />
            <StatCard icon={CalendarCheck} label={t("admin.allAppointments")} value={stats.appointments} tone="slate" />
            <StatCard icon={Layers} label={t("admin.specialties")} value={stats.specialties} tone="amber" />
            <StatCard icon={UserRoundX} label={t("admin.blockedPatients")} value={stats.blockedPatients} tone="red" />
          </div>

          <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <h2 className="mb-4 text-lg font-bold text-slate-800">{t("admin.byStatus")}</h2>
            <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {Object.entries(stats.statusCounts).map(([status, count]) => (
                <li key={status} className="flex items-center justify-between rounded-lg bg-slate-50 p-4">
                  <StatusBadge status={status} />
                  <span className="text-xl font-bold text-slate-800">{count}</span>
                </li>
              ))}
            </ul>
          </section>
        </>
      )}
    </PageContainer>
  );
}
