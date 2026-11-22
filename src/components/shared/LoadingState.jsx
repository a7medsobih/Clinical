// Shown while data is loading
import { Spinner } from "@/components/ui/spinner";

export default function LoadingState({ text }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-16 text-slate-500">
      <Spinner className="size-8 text-blue-600" />
      {text && <p>{text}</p>}
    </div>
  );
}
