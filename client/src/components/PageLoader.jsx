import { Loader2 } from "lucide-react";

export default function PageLoader({ label = "Зареждане..." }) {
  return (
    <div className="flex min-h-[50vh] flex-col items-center justify-center gap-3 text-ink-500">
      <Loader2 className="h-8 w-8 animate-spin text-forest-600" />
      <p className="text-sm font-medium">{label}</p>
    </div>
  );
}
