// Stars: shows a rating, or lets the user choose one when onChange is given
import { useTranslation } from "react-i18next";
import { Star } from "lucide-react";
import { cn } from "@/lib/utils";

export default function StarRating({ value = 0, onChange, size = "size-4" }) {
  const { t } = useTranslation();
  const stars = [1, 2, 3, 4, 5];

  // Read-only stars
  if (!onChange) {
    return (
      <span className="inline-flex items-center gap-0.5" aria-label={t("rating.outOf", { value })}>
        {stars.map((n) => (
          <Star key={n} className={cn(size, n <= Math.round(value) ? "fill-amber-400 text-amber-400" : "text-slate-300")} />
        ))}
      </span>
    );
  }

  // Clickable stars (each one is a big button, easy to tap)
  return (
    <div className="flex gap-1" role="radiogroup" aria-label={t("rating.choose")}>
      {stars.map((n) => (
        <button
          key={n}
          type="button"
          role="radio"
          aria-checked={value === n}
          aria-label={t("rating.stars", { count: n })}
          onClick={() => onChange(n)}
          className="rounded-md p-1.5 focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none"
        >
          <Star className={cn("size-8", n <= value ? "fill-amber-400 text-amber-400" : "text-slate-300")} />
        </button>
      ))}
    </div>
  );
}
