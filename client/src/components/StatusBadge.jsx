const STYLES = {
  Available: "bg-forest-100 text-forest-800",
  Adopted: "bg-ink-900 text-cream-50",
  Pending: "bg-sun-100 text-amber-800",
  Approved: "bg-forest-100 text-forest-800",
  Rejected: "bg-rose-50 text-rose-700",
  active: "bg-forest-100 text-forest-800",
  pending: "bg-sun-100 text-amber-800",
  rejected: "bg-rose-50 text-rose-700",
  admin: "bg-clay-100 text-clay-600",
  user: "bg-cream-100 text-ink-700",
};

const LABELS = {
  Available: "Свободно",
  Adopted: "Осиновено",
  Pending: "В изчакване",
  Approved: "Одобрена",
  Rejected: "Отхвърлена",
  active: "Активен",
  pending: "В изчакване",
  rejected: "Отхвърлен",
  admin: "Администратор",
  user: "Осиновител",
};

export default function StatusBadge({ status, className = "" }) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold leading-none ${
        STYLES[status] || "bg-cream-100 text-ink-700"
      } ${className}`}
    >
      {LABELS[status] || status}
    </span>
  );
}
