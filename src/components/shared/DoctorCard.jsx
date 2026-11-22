// A doctor in a list: photo placeholder, specialty, fee, rating, area and next free day.
// The whole card opens the doctor profile.
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { CalendarCheck, MapPin, Star } from "lucide-react";

import { formatDate, formatMoney, specialtyName } from "@/lib/format";
import { Button } from "@/components/ui/button";

// The first letters of the name, e.g. "Ahmed Hassan" -> "AH"
const initials = (name) =>
  name
    .split(" ")
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();

export default function DoctorCard({ doctor, linkSearch = "" }) {
  const { t } = useTranslation();
  const link = `/doctors/${doctor.id}${linkSearch}`;

  return (
    <article className="group relative flex flex-col gap-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-blue-300 hover:shadow-md">
      <div className="flex items-start gap-4">
        {/* Photo placeholder */}
        <div className="flex size-16 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-blue-500 to-teal-400 text-lg font-bold text-white">
          {initials(doctor.name)}
        </div>

        <div className="min-w-0 flex-1">
          <h3 className="truncate text-lg font-bold text-slate-800">
            {/* The link covers the whole card (after:absolute) so the card is clickable */}
            <Link to={link} className="after:absolute after:inset-0 focus-visible:outline-none">
              {t("common.dr")} {doctor.name}
            </Link>
          </h3>
          <p className="font-semibold text-blue-600">{specialtyName(doctor.specialty.name)}</p>
          <div className="mt-1 flex items-center gap-1 text-sm text-slate-600">
            <Star className="size-4 fill-amber-400 text-amber-400" aria-hidden />
            {doctor.rating ? (
              <span>
                <strong>{doctor.rating}</strong> ({t("doctor.reviewsCount", { count: doctor.reviewsCount })})
              </span>
            ) : (
              <span>{t("doctor.noRatingYet")}</span>
            )}
          </div>
        </div>
      </div>

      <dl className="grid gap-2 text-sm text-slate-600">
        <div className="flex items-center gap-2">
          <MapPin className="size-4 shrink-0 text-slate-400" aria-hidden />
          <dt className="sr-only">{t("doctor.area")}</dt>
          <dd className="truncate">{doctor.area || t("doctor.noClinicYet")}</dd>
        </div>
        <div className="flex items-center gap-2">
          <CalendarCheck className="size-4 shrink-0 text-green-600" aria-hidden />
          <dt className="sr-only">{t("doctor.nextFreeDay")}</dt>
          <dd className={doctor.nextFreeDay ? "font-semibold text-green-700" : "text-slate-500"}>
            {doctor.nextFreeDay ? `${t("doctor.nextFree")}: ${formatDate(doctor.nextFreeDay)}` : t("doctor.noFreeDays")}
          </dd>
        </div>
      </dl>

      <div className="mt-auto flex items-center justify-between gap-3 border-t border-slate-100 pt-4">
        <p className="text-sm text-slate-500">
          {t("doctor.fee")} <span className="text-lg font-bold text-slate-800">{formatMoney(doctor.fee)}</span>
        </p>
        <Button size="sm" className="relative z-10 h-10" asChild>
          <Link to={link}>{t("doctor.book")}</Link>
        </Button>
      </div>
    </article>
  );
}
