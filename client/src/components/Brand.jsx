import { Link } from "react-router-dom";
import { PawPrint } from "lucide-react";

export default function Brand({ inverted = false, onClick }) {
  return (
    <Link
      to="/"
      onClick={onClick}
      className="group inline-flex items-center gap-2.5"
      aria-label="Начало на PawHaven"
    >
      <span
        className={`grid h-10 w-10 place-items-center rounded-2xl transition-transform duration-200 group-hover:-rotate-6 ${
          inverted ? "bg-cream-50 text-forest-700" : "bg-forest-600 text-cream-50"
        }`}
      >
        <PawPrint className="h-5 w-5" strokeWidth={2.2} />
      </span>
      <span
        className={`font-display text-2xl font-semibold tracking-tight ${
          inverted ? "text-cream-50" : "text-ink-900"
        }`}
      >
        Paw<span className={inverted ? "text-forest-200" : "text-forest-600"}>Haven</span>
      </span>
    </Link>
  );
}
