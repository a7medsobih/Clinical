// Doctor profile.
// Left: info, map, contact buttons (booking by contacting the clinic), working hours, reviews.
// Right: online booking in 3 steps (BookingPanel).
import { useParams, useSearchParams, Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Clock, Facebook, Instagram, MapPin, MessageCircle, Phone, UserX } from "lucide-react";

import { useFetch } from "@/hooks/useFetch";
import { dayName, formatDate, formatMoney, formatTime, specialtyName } from "@/lib/format";
import { Button } from "@/components/ui/button";
import PageContainer from "@/components/shared/PageContainer";
import LoadingState from "@/components/shared/LoadingState";
import ErrorState from "@/components/shared/ErrorState";
import EmptyState from "@/components/shared/EmptyState";
import ClinicMap from "@/components/shared/ClinicMap";
import StarRating from "@/components/shared/StarRating";
import BookingPanel from "@/components/shared/BookingPanel";

// A white card with a title
function Section({ title, children }) {
  return (
    <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <h2 className="mb-4 text-lg font-bold text-slate-800">{title}</h2>
      {children}
    </section>
  );
}

export default function DoctorProfile() {
  const { t } = useTranslation();
  const { id } = useParams();
  const [params] = useSearchParams();
  const { data: doctor, loading, error, reload } = useFetch(`/doctors/${id}`);

  if (loading) return <LoadingState />;
  if (error) {
    return (
      <PageContainer>
        {error.includes("not found") ? (
          <EmptyState
            icon={UserX}
            title={t("doctor.notFound")}
            action={
              <Button asChild>
                <Link to="/search">{t("nav.findDoctor")}</Link>
              </Button>
            }
          />
        ) : (
          <ErrorState message={error} onRetry={reload} />
        )}
      </PageContainer>
    );
  }

  const clinic = doctor.clinic;

  // Contact buttons: the second booking type (call the clinic directly)
  const contacts = [
    clinic?.phone && { icon: Phone, label: t("doctor.call"), href: `tel:${clinic.phone}` },
    clinic?.whatsapp && { icon: MessageCircle, label: "WhatsApp", href: `https://wa.me/${clinic.whatsapp.replace(/\D/g, "")}` },
    clinic?.facebook && { icon: Facebook, label: "Facebook", href: clinic.facebook },
    clinic?.instagram && { icon: Instagram, label: "Instagram", href: clinic.instagram },
  ].filter(Boolean);

  return (
    <PageContainer>
      <div className="grid gap-6 lg:grid-cols-[1fr_420px] lg:items-start">
        {/* ---------- Left: information ---------- */}
        <div className="space-y-6">
          <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm md:p-6">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
              <div className="flex size-24 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-blue-500 to-teal-400 text-3xl font-bold text-white">
                {doctor.name.charAt(0)}
              </div>
              <div className="flex-1">
                <h1 className="text-2xl font-bold text-slate-800 md:text-3xl">
                  {t("common.dr")} {doctor.name}
                </h1>
                <p className="text-lg font-semibold text-blue-600">{specialtyName(doctor.specialty.name)}</p>
                <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-slate-600">
                  <span className="flex items-center gap-1.5">
                    <StarRating value={doctor.rating || 0} />
                    {doctor.rating ? `${doctor.rating} (${t("doctor.reviewsCount", { count: doctor.reviewsCount })})` : t("doctor.noRatingYet")}
                  </span>
                  <span>
                    {t("doctor.fee")}: <strong className="text-slate-800">{formatMoney(doctor.fee)}</strong>
                  </span>
                </div>
              </div>
            </div>
            {doctor.bio && <p className="mt-5 leading-relaxed text-slate-600">{doctor.bio}</p>}
          </section>

          <Section title={t("doctor.clinic")}>
            {clinic ? (
              <div className="space-y-4">
                <div>
                  <p className="font-semibold text-slate-800">{clinic.name}</p>
                  <p className="flex items-center gap-1.5 text-slate-600">
                    <MapPin className="size-4 shrink-0 text-slate-400" aria-hidden /> {clinic.address}
                  </p>
                </div>
                {clinic.latitude != null && <ClinicMap latitude={clinic.latitude} longitude={clinic.longitude} />}

                {contacts.length > 0 && (
                  <div>
                    <p className="mb-2 text-sm text-slate-500">{t("doctor.contactHint")}</p>
                    <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                      {contacts.map((c) => (
                        <Button key={c.label} asChild variant="outline">
                          <a href={c.href} target={c.href.startsWith("http") ? "_blank" : undefined} rel="noreferrer">
                            <c.icon /> {c.label}
                          </a>
                        </Button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <p className="text-slate-500">{t("doctor.noClinicYet")}</p>
            )}
          </Section>

          <Section title={t("doctor.workingHours")}>
            {doctor.schedules.length > 0 ? (
              <ul className="divide-y divide-slate-100">
                {doctor.schedules.map((s) => (
                  <li key={s.id} className="flex items-center justify-between py-2.5">
                    <span className="font-medium text-slate-700">{dayName(s.dayOfWeek)}</span>
                    <span className="flex items-center gap-1.5 text-slate-600">
                      <Clock className="size-4 text-slate-400" aria-hidden />
                      {formatTime(s.startTime)} – {formatTime(s.endTime)}
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-slate-500">{t("doctor.noHoursYet")}</p>
            )}
          </Section>

          <Section title={t("doctor.reviews")}>
            {doctor.reviews.length > 0 ? (
              <ul className="space-y-4">
                {doctor.reviews.map((r) => (
                  <li key={r.id} className="rounded-lg bg-slate-50 p-4">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-slate-800">{r.patientName}</span>
                      <span className="text-sm text-slate-500">{formatDate(r.date)}</span>
                    </div>
                    <StarRating value={r.rating} />
                    {r.comment && <p className="mt-1 text-slate-600">{r.comment}</p>}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-slate-500">{t("doctor.noReviews")}</p>
            )}
          </Section>
        </div>

        {/* ---------- Right: booking ---------- */}
        <div className="lg:sticky lg:top-24">
          <BookingPanel key={doctor.id} doctor={doctor} initialDate={params.get("date")} />
        </div>
      </div>
    </PageContainer>
  );
}
