// My records (patient): a timeline of completed visits with the diagnosis and files.
// "Print / Save as PDF" uses the browser print window (window.print()).
import { useState } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { FileHeart, Printer, Star } from "lucide-react";

import { useAuth } from "@/context/AuthContext";
import { useFetch } from "@/hooks/useFetch";
import { formatLongDate, today } from "@/lib/format";
import { Button } from "@/components/ui/button";
import PageContainer from "@/components/shared/PageContainer";
import PageHeader from "@/components/shared/PageHeader";
import LoadingState from "@/components/shared/LoadingState";
import ErrorState from "@/components/shared/ErrorState";
import EmptyState from "@/components/shared/EmptyState";
import VisitTimeline from "@/components/shared/VisitTimeline";
import StarRating from "@/components/shared/StarRating";
import RateDialog from "@/components/shared/RateDialog";

export default function MyRecords() {
  const { t } = useTranslation();
  const { user } = useAuth();
  const { data: visits, loading, error, reload } = useFetch("/records/me");
  const [toRate, setToRate] = useState(null);

  const hasVisits = visits?.length > 0;

  return (
    <PageContainer className="max-w-4xl">
      <PageHeader
        title={t("records.title")}
        subtitle={t("records.subtitle")}
        action={
          hasVisits && (
            <Button onClick={() => window.print()}>
              <Printer /> {t("records.print")}
            </Button>
          )
        }
      />

      {/* Only visible on paper: who and when */}
      <div className="mb-6 hidden print:block">
        <p className="text-lg font-bold">{user.name}</p>
        <p>
          {t("records.printedOn")} {formatLongDate(today())}
        </p>
      </div>

      {loading && <LoadingState />}
      {error && <ErrorState message={error} onRetry={reload} />}

      {!loading && !error && !hasVisits && (
        <EmptyState
          icon={FileHeart}
          title={t("records.empty")}
          description={t("records.emptyHint")}
          action={
            <Button asChild>
              <Link to="/search">{t("nav.findDoctor")}</Link>
            </Button>
          }
        />
      )}

      {hasVisits && (
        <VisitTimeline visits={visits}>
          {(visit) => (
            <div className="no-print mt-4 border-t border-slate-100 pt-4">
              {visit.review ? (
                <p className="flex items-center gap-2 text-sm text-slate-500">
                  {t("records.yourRating")} <StarRating value={visit.review.rating} />
                </p>
              ) : (
                <Button variant="outline" onClick={() => setToRate(visit)}>
                  <Star /> {t("appointments.rate")}
                </Button>
              )}
            </div>
          )}
        </VisitTimeline>
      )}

      <RateDialog appointment={toRate} onClose={() => setToRate(null)} onRated={reload} />
    </PageContainer>
  );
}
