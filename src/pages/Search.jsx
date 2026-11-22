// Search results: filters on the side (on top on mobile) and doctor cards.
// The filters live in the URL (?specialty=&name=&area=) so a search can be shared or reloaded.
import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { SearchX, SlidersHorizontal } from "lucide-react";

import { useFetch } from "@/hooks/useFetch";
import { specialtyName } from "@/lib/format";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select";
import { Skeleton } from "@/components/ui/skeleton";
import PageContainer from "@/components/shared/PageContainer";
import PageHeader from "@/components/shared/PageHeader";
import FormField from "@/components/shared/FormField";
import DoctorCard from "@/components/shared/DoctorCard";
import EmptyState from "@/components/shared/EmptyState";
import ErrorState from "@/components/shared/ErrorState";

export default function Search() {
  const { t } = useTranslation();
  const [params, setParams] = useSearchParams();
  const { data: specialties } = useFetch("/specialties");
  const { data: doctors, loading, error, reload } = useFetch(`/doctors?${params}`);

  // The filter form (applied when the user presses "Search")
  const [filters, setFilters] = useState({
    specialty: params.get("specialty") || "",
    name: params.get("name") || "",
    area: params.get("area") || "",
  });

  const change = (event) => setFilters({ ...filters, [event.target.name]: event.target.value });

  function applyFilters(event) {
    event.preventDefault();
    const next = {};
    Object.entries(filters).forEach(([key, value]) => {
      if (value.trim()) next[key] = value.trim();
    });
    setParams(next);
  }

  function clearFilters() {
    setFilters({ specialty: "", name: "", area: "" });
    setParams({});
  }

  return (
    <PageContainer>
      <PageHeader title={t("search.title")} subtitle={t("search.subtitle")} />

      <div className="grid gap-6 lg:grid-cols-[280px_1fr]">
        {/* Filters */}
        <aside>
          <form onSubmit={applyFilters} className="space-y-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm lg:sticky lg:top-24">
            <h2 className="flex items-center gap-2 font-bold text-slate-800">
              <SlidersHorizontal className="size-4" aria-hidden /> {t("search.filters")}
            </h2>
            <FormField label={t("search.specialty")} id="specialty">
              <NativeSelect id="specialty" name="specialty" value={filters.specialty} onChange={change}>
                <NativeSelectOption value="">{t("search.anySpecialty")}</NativeSelectOption>
                {specialties?.map((s) => (
                  <NativeSelectOption key={s.id} value={s.id}>
                    {specialtyName(s.name)}
                  </NativeSelectOption>
                ))}
              </NativeSelect>
            </FormField>
            <FormField label={t("search.doctorName")} id="name">
              <Input id="name" name="name" value={filters.name} onChange={change} placeholder={t("search.namePlaceholder")} />
            </FormField>
            <FormField label={t("search.area")} id="area">
              <Input id="area" name="area" value={filters.area} onChange={change} placeholder={t("search.areaPlaceholder")} />
            </FormField>
            <div className="flex gap-2">
              <Button type="submit" className="flex-1">
                {t("common.search")}
              </Button>
              <Button type="button" variant="outline" onClick={clearFilters}>
                {t("search.clear")}
              </Button>
            </div>
          </form>
        </aside>

        {/* Results */}
        <section aria-live="polite">
          {loading && (
            <div className="grid gap-4 md:grid-cols-2">
              {[1, 2, 3, 4].map((n) => (
                <Skeleton key={n} className="h-60 rounded-xl" />
              ))}
            </div>
          )}

          {error && <ErrorState message={error} onRetry={reload} />}

          {!loading && !error && doctors?.length === 0 && (
            <EmptyState
              icon={SearchX}
              title={t("search.noResults")}
              description={t("search.noResultsHint")}
              action={
                <Button variant="outline" onClick={clearFilters}>
                  {t("search.showAll")}
                </Button>
              }
            />
          )}

          {!loading && !error && doctors?.length > 0 && (
            <>
              <p className="mb-4 text-sm text-slate-500">{t("search.found", { count: doctors.length })}</p>
              <div className="grid gap-4 md:grid-cols-2">
                {doctors.map((doctor) => (
                  <DoctorCard key={doctor.id} doctor={doctor} />
                ))}
              </div>
            </>
          )}
        </section>
      </div>
    </PageContainer>
  );
}
