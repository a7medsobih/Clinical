// The same width and spacing on every page
import { cn } from "@/lib/utils";

export default function PageContainer({ className, children }) {
  return <div className={cn("mx-auto max-w-6xl px-4 py-6 md:py-8", className)}>{children}</div>;
}
