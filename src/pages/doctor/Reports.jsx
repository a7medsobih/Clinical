// Reports (doctor): simple numbers and one bar chart of the last 7 days (react-chartjs-2)
import { useTranslation } from "react-i18next";
import { Bar } from "react-chartjs-2";
import { Chart as ChartJS, BarElement, CategoryScale, LinearScale, Tooltip } from "chart.js";
import { CalendarDays, CheckCircle2, Star, UserX, XCircle } from "lucide-react";

import { useFetch } from "@/hooks/useFetch";
import { formatWeekday } from "@/lib/format";
import PageContainer from "@/components/shared/PageContainer";
import PageHeader from "@/components/shared/PageHeader";
import LoadingState from "@/components/shared/LoadingState";
import ErrorState from "@/components/shared/ErrorState";
import StatCard from "@/components/shared/StatCard";

// chart.js needs to know which parts we use
ChartJS.register(BarElement, CategoryScale, LinearScale, Tooltip);
ChartJS.defaults.font.family = "Cairo, sans-serif";

export default function Reports() {
  const { t } = useTranslation();
  const { data: stats, loading, error, reload } = useFetch("/doctors/me/stats");

  if (loading) return <LoadingState />;
  if (error) {
    return (
      <PageContainer>
        <ErrorState message={error} onRetry={reload} />
      </PageContainer>
    );
  }

  const chartData = {
    labels: stats.lastSevenDays.map((d) => formatWeekday(d.date)),
    datasets: [
      {
        label: t("reports.appointments"),
        data: stats.lastSevenDays.map((d) => d.count),
        backgroundColor: "#2563eb", // blue-600
        borderRadius: 6,
        maxBarThickness: 48,
      },
    ],
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    scales: { y: { beginAtZero: true, ticks: { precision: 0 } } },
  };

  return (
    <PageContainer>
      <PageHeader title={t("reports.title")} subtitle={t("reports.subtitle")} />

      <div className="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-5">
        <StatCard icon={CalendarDays} label={t("reports.today")} value={stats.todayCount} />
        <StatCard icon={CheckCircle2} label={t("status.completed")} value={stats.statusCounts.completed} tone="green" />
        <StatCard icon={XCircle} label={t("status.cancelled")} value={stats.statusCounts.cancelled} tone="slate" />
        <StatCard icon={UserX} label={t("status.no_show")} value={stats.statusCounts.no_show} tone="amber" />
        <StatCard icon={Star} label={t("reports.rating")} value={stats.averageRating ? `${stats.averageRating} / 5` : "—"} tone="purple" />
      </div>

      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="text-lg font-bold text-slate-800">{t("reports.chartTitle")}</h2>
        <p className="mb-4 text-sm text-slate-500">{t("reports.chartHint")}</p>
        <div className="h-72">
          <Bar data={chartData} options={chartOptions} aria-label={t("reports.chartTitle")} />
        </div>
      </section>
    </PageContainer>
  );
}
