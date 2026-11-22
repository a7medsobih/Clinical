// Online booking in 3 steps: 1. pick a day  2. pick a time  3. confirm.
// When the day is full, FullDayNotice shows other doctors and the waiting list.
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";
import { CalendarCheck, CalendarX, Check, LogIn } from "lucide-react";

import api, { errorMessage } from "@/services/api";
import { useAuth } from "@/context/AuthContext";
import { useFetch } from "@/hooks/useFetch";
import { dayOfWeek, formatDateTime, formatDayMonth, formatLongDate, formatMoney, formatTime, formatWeekday, nextDays } from "@/lib/format";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import ErrorState from "./ErrorState";
import FullDayNotice from "./FullDayNotice";

// The step indicator at the top: ① Day — ② Time — ③ Confirm
function Steps({ current }) {
  const { t } = useTranslation();
  const steps = [t("booking.stepDay"), t("booking.stepTime"), t("booking.stepConfirm")];

  return (
    <ol className="mb-6 flex items-center gap-2">
      {steps.map((label, index) => {
        const number = index + 1;
        const done = number < current;
        const active = number === current;
        return (
          <li key={label} className="flex flex-1 items-center gap-2">
            <span
              className={cn(
                "flex size-8 shrink-0 items-center justify-center rounded-full text-sm font-bold",
                done && "bg-green-600 text-white",
                active && "bg-blue-600 text-white ring-4 ring-blue-100",
                !done && !active && "bg-slate-100 text-slate-500"
              )}
              aria-current={active ? "step" : undefined}
            >
              {done ? <Check className="size-4" /> : number}
            </span>
            <span className={cn("text-sm font-semibold", active ? "text-slate-800" : "text-slate-500")}>{label}</span>
            {number < 3 && <span className="h-px flex-1 bg-slate-200" aria-hidden />}
          </li>
        );
      })}
    </ol>
  );
}

export default function BookingPanel({ doctor, initialDate }) {
  const { t } = useTranslation();
  const { user } = useAuth();
  const navigate = useNavigate();

  const days = nextDays(7);
  const workingDays = doctor.schedules.map((s) => s.dayOfWeek);
  const isWorkingDay = (date) => workingDays.includes(dayOfWeek(date));

  // Start on the day from the link (?date=) or on the first working day
  const [date, setDate] = useState(() => (days.includes(initialDate) ? initialDate : days.find(isWorkingDay) || null));
  const [time, setTime] = useState(null);
  const [sending, setSending] = useState(false);

  const slotsUrl = date ? `/doctors/${doctor.id}/slots?date=${date}` : null;
  const { data: day, loading, error, reload } = useFetch(slotsUrl);

  const step = !date ? 1 : !time ? 2 : 3;

  function chooseDate(newDate) {
    setDate(newDate);
    setTime(null);
  }

  // A visitor goes to login, then comes back to this doctor and this day
  function goToLogin() {
    navigate("/login", { state: { from: `/doctors/${doctor.id}?date=${date}` } });
  }

  async function confirmBooking() {
    setSending(true);
    try {
      await api.post("/appointments", { doctorId: doctor.id, date, time });
      toast.success(t("booking.booked", { when: formatDateTime(date, time) }));
      navigate("/my-appointments");
    } catch (err) {
      toast.error(errorMessage(err));
      setTime(null);
      reload(); // the time may be taken now: show the fresh list
      setSending(false);
    }
  }

  if (workingDays.length === 0) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-6 text-center shadow-sm">
        <CalendarX className="mx-auto size-10 text-slate-400" aria-hidden />
        <p className="mt-3 font-semibold text-slate-800">{t("booking.noOnlineBooking")}</p>
        <p className="mt-1 text-sm text-slate-500">{t("booking.useContact")}</p>
      </div>
    );
  }

  const freeSlots = day?.slots.filter((s) => !s.taken) || [];

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm md:p-6">
      <h2 className="mb-1 text-xl font-bold text-slate-800">{t("booking.title")}</h2>
      <p className="mb-5 text-sm text-slate-500">{t("booking.subtitle")}</p>

      <Steps current={step} />

      {/* Step 1: the day */}
      <h3 className="mb-3 font-semibold text-slate-700">1. {t("booking.pickDay")}</h3>
      <div className="mb-6 grid grid-cols-4 gap-2 sm:grid-cols-7 lg:grid-cols-4">
        {days.map((d) => {
          const works = isWorkingDay(d);
          const selected = d === date;
          return (
            <button
              key={d}
              type="button"
              disabled={!works}
              onClick={() => chooseDate(d)}
              aria-pressed={selected}
              className={cn(
                "flex min-h-16 flex-col items-center justify-center rounded-lg border px-1 py-2 text-sm transition focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none",
                selected && "border-blue-600 bg-blue-600 text-white",
                !selected && works && "border-slate-200 bg-white text-slate-700 hover:border-blue-400 hover:bg-blue-50",
                !works && "cursor-not-allowed border-dashed border-slate-200 bg-slate-50 text-slate-400"
              )}
            >
              <span className="font-semibold">{formatWeekday(d)}</span>
              <span className="text-xs">{formatDayMonth(d)}</span>
            </button>
          );
        })}
      </div>

      {/* Step 2: the time */}
      {date && (
        <>
          <h3 className="mb-3 font-semibold text-slate-700">
            2. {t("booking.pickTime")} <span className="font-normal text-slate-500">– {formatLongDate(date)}</span>
          </h3>

          {loading && (
            <div className="mb-6 grid grid-cols-3 gap-2">
              {[1, 2, 3, 4, 5, 6].map((n) => (
                <Skeleton key={n} className="h-11" />
              ))}
            </div>
          )}

          {error && <ErrorState message={error} onRetry={reload} />}

          {!loading && day?.full && <FullDayNotice doctor={doctor} date={date} onLogin={goToLogin} />}

          {!loading && day && !day.full && freeSlots.length === 0 && (
            <p className="mb-6 rounded-lg bg-slate-50 p-4 text-center text-slate-600">{t("booking.noTimesLeft")}</p>
          )}

          {!loading && day && !day.full && freeSlots.length > 0 && (
            <div className="mb-6 grid grid-cols-3 gap-2">
              {day.slots.map((slot) => (
                <button
                  key={slot.time}
                  type="button"
                  disabled={slot.taken}
                  onClick={() => setTime(slot.time)}
                  aria-pressed={slot.time === time}
                  title={slot.taken ? t("booking.taken") : undefined}
                  className={cn(
                    "h-11 rounded-lg border text-sm font-semibold transition focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none",
                    slot.time === time && "border-blue-600 bg-blue-600 text-white",
                    slot.time !== time && !slot.taken && "border-slate-200 text-slate-700 hover:border-blue-400 hover:bg-blue-50",
                    slot.taken && "cursor-not-allowed border-slate-100 bg-slate-100 text-slate-400 line-through"
                  )}
                >
                  {formatTime(slot.time)}
                </button>
              ))}
            </div>
          )}
        </>
      )}

      {/* Step 3: confirm */}
      {time && (
        <>
          <h3 className="mb-3 font-semibold text-slate-700">3. {t("booking.confirm")}</h3>
          <dl className="mb-4 space-y-2 rounded-lg border border-blue-100 bg-blue-50 p-4 text-sm">
            <div className="flex justify-between gap-2">
              <dt className="text-slate-500">{t("booking.doctor")}</dt>
              <dd className="font-semibold text-slate-800">
                {t("common.dr")} {doctor.name}
              </dd>
            </div>
            <div className="flex justify-between gap-2">
              <dt className="text-slate-500">{t("booking.when")}</dt>
              <dd className="font-semibold text-slate-800">{formatDateTime(date, time)}</dd>
            </div>
            {doctor.clinic && (
              <div className="flex justify-between gap-2">
                <dt className="text-slate-500">{t("booking.where")}</dt>
                <dd className="text-end font-semibold text-slate-800">{doctor.clinic.address}</dd>
              </div>
            )}
            <div className="flex justify-between gap-2 border-t border-blue-100 pt-2">
              <dt className="text-slate-500">{t("booking.feeAtClinic")}</dt>
              <dd className="font-bold text-slate-800">{formatMoney(doctor.fee)}</dd>
            </div>
          </dl>

          {!user && (
            <Button className="w-full" size="lg" onClick={goToLogin}>
              <LogIn /> {t("booking.loginToBook")}
            </Button>
          )}
          {user?.role === "patient" && (
            <Button className="w-full" size="lg" loading={sending} onClick={confirmBooking}>
              {!sending && <CalendarCheck />} {t("booking.confirmButton")}
            </Button>
          )}
          {user && user.role !== "patient" && (
            <p className="rounded-lg bg-amber-50 p-3 text-center text-sm text-amber-800">{t("booking.patientsOnly")}</p>
          )}
        </>
      )}
    </div>
  );
}
