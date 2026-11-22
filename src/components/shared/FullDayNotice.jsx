// When a day is fully booked it is never a dead end:
// we show other doctors of the same specialty and a "Join waiting list" button.
import { useState } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";
import { CalendarClock, ListPlus } from "lucide-react";

import api, { errorMessage } from "@/services/api";
import { useAuth } from "@/context/AuthContext";
import { useFetch } from "@/hooks/useFetch";
import { formatDate, formatMoney, specialtyName } from "@/lib/format";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";

export default function FullDayNotice({ doctor, date, onLogin }) {
  const { t } = useTranslation();
  const { user } = useAuth();
  const { data: alternatives, loading } = useFetch(`/doctors/${doctor.id}/alternatives?date=${date}`);
  const [position, setPosition] = useState(null);
  const [joining, setJoining] = useState(false);

  async function joinWaitingList() {
    setJoining(true);
    try {
      const res = await api.post("/waiting-list", { doctorId: doctor.id, date });
      setPosition(res.data.data.position);
      toast.success(t("waiting.joined", { position: res.data.data.position }));
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setJoining(false);
    }
  }

  return (
    <div className="mb-6 space-y-4">
      {/* The notice */}
      <div className="rounded-lg border border-amber-200 bg-amber-50 p-4">
        <p className="flex items-center gap-2 font-semibold text-amber-900">
          <CalendarClock className="size-5 shrink-0" aria-hidden />
          {t("waiting.fullTitle", { name: doctor.name })}
        </p>
        <p className="mt-1 text-sm text-amber-800">{t("waiting.fullText")}</p>

        {/* Waiting list */}
        <div className="mt-4">
          {position ? (
            <p className="rounded-lg bg-purple-100 p-3 text-center font-semibold text-purple-800">
              {t("waiting.yourPosition", { position })}
            </p>
          ) : user?.role === "patient" ? (
            <Button variant="outline" className="w-full bg-white" loading={joining} onClick={joinWaitingList}>
              {!joining && <ListPlus />} {t("waiting.join")}
            </Button>
          ) : !user ? (
            <Button variant="outline" className="w-full bg-white" onClick={onLogin}>
              {t("waiting.loginToJoin")}
            </Button>
          ) : null}
        </div>
      </div>

      {/* Other doctors */}
      <div>
        <h4 className="mb-2 font-semibold text-slate-700">{t("waiting.alternatives", { date: formatDate(date) })}</h4>
        {loading && <Spinner className="mx-auto size-6 text-blue-600" />}
        {!loading && alternatives?.length === 0 && <p className="text-sm text-slate-500">{t("waiting.noAlternatives")}</p>}
        <ul className="space-y-2">
          {alternatives?.map((alt) => (
            <li key={alt.id} className="flex items-center justify-between gap-3 rounded-lg border border-slate-200 p-3">
              <div className="min-w-0">
                <p className="truncate font-semibold text-slate-800">
                  {t("common.dr")} {alt.name}
                </p>
                <p className="truncate text-sm text-slate-500">
                  {specialtyName(alt.specialty.name)} · {alt.area || "—"} · {formatMoney(alt.fee)}
                </p>
              </div>
              <Button asChild size="sm" className="h-10 shrink-0">
                <Link to={`/doctors/${alt.id}?date=${date}`}>{t("doctor.book")}</Link>
              </Button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
