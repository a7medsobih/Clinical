// Home (visitor): a big search box, specialty shortcuts and "How it works" in 3 steps
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { CalendarCheck, MapPin, Search as SearchIcon, Stethoscope, UserRoundSearch } from "lucide-react";

import { useFetch } from "@/hooks/useFetch";
import { specialtyName } from "@/lib/format";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select";
import FormField from "@/components/shared/FormField";

export default function Home() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { data: specialties } = useFetch("/specialties");
  const [specialty, setSpecialty] = useState("");
  const [area, setArea] = useState("");

  function handleSearch(event) {
    event.preventDefault();
    const params = new URLSearchParams();
    if (specialty) params.set("specialty", specialty);
    if (area.trim()) params.set("area", area.trim());
    navigate(`/search?${params}`);
  }

  const steps = [
    { icon: UserRoundSearch, title: t("home.step1Title"), text: t("home.step1Text") },
    { icon: CalendarCheck, title: t("home.step2Title"), text: t("home.step2Text") },
    { icon: Stethoscope, title: t("home.step3Title"), text: t("home.step3Text") },
  ];

  return (
    <>
      {/* Hero + search box */}
      <section className="bg-gradient-to-b from-blue-50 to-slate-50">
        <div className="mx-auto max-w-6xl px-4 pt-12 pb-16 md:pt-20 md:pb-24">
          <div className="mx-auto max-w-3xl text-center">
            <h1 className="text-3xl leading-tight font-extrabold text-slate-800 md:text-5xl">{t("home.title")}</h1>
            <p className="mt-4 text-lg text-slate-500">{t("home.subtitle")}</p>
          </div>

          <form
            onSubmit={handleSearch}
            className="mx-auto mt-10 grid max-w-4xl gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-lg md:grid-cols-[1fr_1fr_auto] md:items-end"
          >
            <FormField label={t("search.specialty")} id="home-specialty">
              <NativeSelect id="home-specialty" value={specialty} onChange={(e) => setSpecialty(e.target.value)}>
                <NativeSelectOption value="">{t("search.anySpecialty")}</NativeSelectOption>
                {specialties?.map((s) => (
                  <NativeSelectOption key={s.id} value={s.id}>
                    {specialtyName(s.name)}
                  </NativeSelectOption>
                ))}
              </NativeSelect>
            </FormField>
            <FormField label={t("search.area")} id="home-area">
              <Input id="home-area" value={area} onChange={(e) => setArea(e.target.value)} placeholder={t("search.areaPlaceholder")} />
            </FormField>
            <Button type="submit" size="lg" className="h-11 md:w-auto">
              <SearchIcon /> {t("home.findDoctor")}
            </Button>
          </form>
        </div>
      </section>

      {/* Specialty shortcuts */}
      <section className="mx-auto max-w-6xl px-4 py-12">
        <h2 className="text-2xl font-bold text-slate-800">{t("home.browseTitle")}</h2>
        <p className="mt-1 text-slate-500">{t("home.browseText")}</p>
        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {specialties?.map((s) => (
            <Link
              key={s.id}
              to={`/search?specialty=${s.id}`}
              className="flex min-h-14 items-center gap-3 rounded-xl border border-slate-200 bg-white p-4 font-semibold text-slate-700 shadow-sm transition hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700"
            >
              <Stethoscope className="size-5 shrink-0 text-blue-600" aria-hidden />
              <span>{specialtyName(s.name)}</span>
            </Link>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section className="border-y border-slate-200 bg-white">
        <div className="mx-auto max-w-6xl px-4 py-14">
          <h2 className="text-center text-2xl font-bold text-slate-800">{t("home.howTitle")}</h2>
          <ol className="mt-10 grid gap-8 md:grid-cols-3">
            {steps.map((step, index) => (
              <li key={step.title} className="flex flex-col items-center text-center">
                <div className="relative flex size-16 items-center justify-center rounded-2xl bg-blue-600 text-white shadow-md">
                  <step.icon className="size-7" aria-hidden />
                  <span className="absolute -top-2 -end-2 flex size-7 items-center justify-center rounded-full bg-teal-500 text-sm font-bold">
                    {index + 1}
                  </span>
                </div>
                <h3 className="mt-4 text-lg font-bold text-slate-800">{step.title}</h3>
                <p className="mt-1 max-w-xs text-slate-500">{step.text}</p>
              </li>
            ))}
          </ol>
          <div className="mt-10 flex justify-center">
            <Button asChild size="lg">
              <Link to="/search">
                <MapPin /> {t("home.seeAll")}
              </Link>
            </Button>
          </div>
        </div>
      </section>
    </>
  );
}
