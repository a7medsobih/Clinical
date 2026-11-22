// Shown when a list is empty: an icon, a friendly message and the next step
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";

export default function EmptyState({ icon: Icon, title, description, action }) {
  return (
    <Empty className="rounded-xl border border-dashed border-slate-300 bg-white">
      <EmptyHeader>
        {Icon && (
          <EmptyMedia variant="icon" className="size-12 bg-blue-50 text-blue-600">
            <Icon />
          </EmptyMedia>
        )}
        <EmptyTitle>{title}</EmptyTitle>
        {description && <EmptyDescription>{description}</EmptyDescription>}
      </EmptyHeader>
      {action && <EmptyContent>{action}</EmptyContent>}
    </Empty>
  );
}
