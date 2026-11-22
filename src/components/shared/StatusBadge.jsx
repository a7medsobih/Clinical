// A colored badge for a status. The colors are the same on every page.
import { useTranslation } from "react-i18next";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

const colors = {
  confirmed: "bg-blue-100 text-blue-700",
  completed: "bg-green-100 text-green-700",
  cancelled: "bg-slate-200 text-slate-700",
  no_show: "bg-amber-100 text-amber-800",
  blocked: "bg-red-100 text-red-700",
  active: "bg-green-100 text-green-700",
  waiting: "bg-purple-100 text-purple-700",
  notified: "bg-purple-100 text-purple-700",
  booked: "bg-green-100 text-green-700",
  expired: "bg-slate-200 text-slate-700",
};

export default function StatusBadge({ status, className }) {
  const { t } = useTranslation();

  return (
    <Badge className={cn("px-2.5 py-1 text-xs font-semibold", colors[status], className)}>
      {t(`status.${status}`)}
    </Badge>
  );
}
