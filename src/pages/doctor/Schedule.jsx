// Working hours (doctor): a toggle per day with from / to times, the appointment length and the daily limit
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";

import api, { errorMessage } from "@/services/api";
import { useAuth } from "@/context/AuthContext";
import { dayName } from "@/lib/format";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select";
import PageContainer from "@/components/shared/PageContainer";
import PageHeader from "@/components/shared/PageHeader";
import FormField from "@/components/shared/FormField";

// Saturday first, as the week starts in Egypt
const WEEK = [6, 0, 1, 2, 3, 4, 5];
const LENGTHS = [10, 15, 20, 30, 45, 60];

// "09:00" -> 540
const toMinutes = (time) => Number(time.slice(0, 2)) * 60 + Number(time.slice(3, 5));

export default function Schedule() {
  const { t } = useTranslation();
  const { user, reloadUser } = useAuth();
  const saved = user.doctor.schedules;

  // One row per day: { on, startTime, endTime }
  const [days, setDays] = useState(() =>
    Object.fromEntries(
      WEEK.map((day) => {
        const s = saved.find((row) => row.dayOfWeek === day);
        return [day, { on: Boolean(s), startTime: s?.startTime || "09:00", endTime: s?.endTime || "17:00" }];
      })
    )
  );
  const [slotMinutes, setSlotMinutes] = useState(saved[0]?.slotMinutes || 20);
  const [dailyLimit, setDailyLimit] = useState(user.doctor.dailyLimit);
  const [errors, setErrors] = useState({});
  const [sending, setSending] = useState(false);

  const updateDay = (day, changes) => setDays({ ...days, [day]: { ...days[day], ...changes } });

  async function handleSubmit(event) {
    event.preventDefault();

    const newErrors = {};
    WEEK.forEach((day) => {
      if (days[day].on && days[day].startTime >= days[day].endTime) newErrors[day] = t("errors.startBeforeEnd");
    });
    if (!(Number(dailyLimit) >= 1)) newErrors.dailyLimit = t("errors.dailyLimitInvalid");
    setErrors(newErrors);
    if (Object.keys(newErrors).length > 0) return;

    const workingDays = WEEK.filter((day) => days[day].on).map((day) => ({
      dayOfWeek: day,
      startTime: days[day].startTime,
      endTime: days[day].endTime,
    }));

    setSending(true);
    try {
      await api.put("/doctors/me/schedule", { days: workingDays, slotMinutes, dailyLimit });
      await reloadUser();
      toast.success(t("schedule.saved"));
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setSending(false);
    }
  }

  return (
    <PageContainer className="max-w-4xl">
      <PageHeader title={t("schedule.title")} subtitle={t("schedule.subtitle")} />

      <form onSubmit={handleSubmit} noValidate className="space-y-6">
        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="mb-4 text-lg font-bold text-slate-800">{t("schedule.days")}</h2>
          <ul className="divide-y divide-slate-100">
            {WEEK.map((day) => {
              const row = days[day];
              const slots = row.on && row.startTime < row.endTime ? Math.floor((toMinutes(row.endTime) - toMinutes(row.startTime)) / slotMinutes) : 0;
              return (
                <li key={day} className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center">
                  <label className="flex min-h-11 items-center gap-3 sm:w-48">
                    <Switch checked={row.on} onCheckedChange={(on) => updateDay(day, { on })} aria-label={dayName(day)} />
                    <span className={cn("font-semibold", row.on ? "text-slate-800" : "text-slate-400")}>{dayName(day)}</span>
                  </label>

                  {row.on ? (
                    <div className="flex flex-1 flex-wrap items-center gap-3">
                      <label className="flex items-center gap-2 text-sm text-slate-600">
                        {t("schedule.from")}
                        <Input type="time" value={row.startTime} onChange={(e) => updateDay(day, { startTime: e.target.value })} className="w-32" />
                      </label>
                      <label className="flex items-center gap-2 text-sm text-slate-600">
                        {t("schedule.to")}
                        <Input type="time" value={row.endTime} onChange={(e) => updateDay(day, { endTime: e.target.value })} className="w-32" />
                      </label>
                      {errors[day] ? (
                        <span className="text-sm text-red-600">{errors[day]}</span>
                      ) : (
                        <span className="text-sm text-slate-500">{t("schedule.slotsCount", { count: slots })}</span>
                      )}
                    </div>
                  ) : (
                    <span className="text-sm text-slate-400">{t("schedule.dayOff")}</span>
                  )}
                </li>
              );
            })}
          </ul>
        </section>

        <section className="grid gap-5 rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:grid-cols-2">
          <FormField label={t("schedule.length")} id="slotMinutes" hint={t("schedule.lengthHint")}>
            <NativeSelect id="slotMinutes" value={slotMinutes} onChange={(e) => setSlotMinutes(Number(e.target.value))}>
              {LENGTHS.map((m) => (
                <NativeSelectOption key={m} value={m}>
                  {t("schedule.minutes", { count: m })}
                </NativeSelectOption>
              ))}
            </NativeSelect>
          </FormField>
          <FormField label={t("schedule.dailyLimit")} id="dailyLimit" error={errors.dailyLimit} hint={t("schedule.dailyLimitHint")}>
            <Input id="dailyLimit" type="number" min="1" value={dailyLimit} onChange={(e) => setDailyLimit(e.target.value)} />
          </FormField>
        </section>

        <div className="flex justify-end">
          <Button type="submit" size="lg" loading={sending}>
            {t("common.saveChanges")}
          </Button>
        </div>
      </form>
    </PageContainer>
  );
}
