import { Link } from "react-router-dom";
import { ArrowRight, CalendarDays, Heart, Ruler } from "lucide-react";
import PetImage from "./PetImage";
import StatusBadge from "./StatusBadge";
import { formatAge, genderLabel, sizeLabel, timeAgo } from "../lib/format";

export default function AnimalCard({ animal, isFavorite = false, onToggleFavorite }) {
  const detailPath = `/animals/${animal.id}`;

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-3xl border border-cream-200/80 bg-white shadow-[var(--shadow-card)] transition duration-300 hover:-translate-y-1 hover:shadow-[var(--shadow-soft)]">
      <div className="relative aspect-[4/3] overflow-hidden bg-cream-100">
        <Link to={detailPath} className="block h-full w-full" aria-label={`Виж ${animal.name}`}>
          <PetImage
            src={animal.imageUrl}
            alt={`${animal.name}, ${animal.breed}`}
            className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
          />
        </Link>
        <div className="absolute left-3 top-3">
          <StatusBadge status={animal.status} className="shadow-sm" />
        </div>
        {onToggleFavorite && (
          <button
            type="button"
            onClick={() => onToggleFavorite(animal)}
            aria-label={isFavorite ? `Премахни ${animal.name} от любими` : `Добави ${animal.name} в любими`}
            aria-pressed={isFavorite}
            className={`absolute right-3 top-3 grid h-10 w-10 place-items-center rounded-full shadow-sm backdrop-blur transition ${
              isFavorite
                ? "bg-clay-500 text-white hover:bg-clay-600"
                : "bg-white/90 text-ink-700 hover:bg-white hover:text-clay-500"
            }`}
          >
            <Heart className={`h-5 w-5 ${isFavorite ? "fill-current" : ""}`} />
          </button>
        )}
      </div>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h3 className="font-display text-2xl font-semibold leading-tight text-ink-900">
              <Link to={detailPath} className="transition hover:text-forest-700">
                {animal.name}
              </Link>
            </h3>
            <p className="mt-1 truncate text-sm text-ink-500">{animal.breed}</p>
          </div>
          <span className="shrink-0 rounded-full bg-cream-100 px-2.5 py-1 text-xs font-medium text-ink-700">
            {animal.species}
          </span>
        </div>

        <div className="mt-4 flex flex-wrap gap-1.5 text-xs font-medium text-ink-700">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-cream-50 px-2.5 py-1">
            <CalendarDays className="h-3.5 w-3.5 text-forest-500" />
            {formatAge(animal.age)}
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-cream-50 px-2.5 py-1">
            <span aria-hidden="true">{animal.gender === "Female" ? "♀" : "♂"}</span>
            {genderLabel(animal.gender)}
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-cream-50 px-2.5 py-1">
            <Ruler className="h-3.5 w-3.5 text-forest-500" />
            {sizeLabel(animal.size)}
          </span>
        </div>

        <div className="mt-auto pt-5">
          <div className="flex items-center justify-between gap-3 border-t border-cream-100 pt-4">
            <span className="text-xs text-ink-500">Публикувано {timeAgo(animal.publishedAt)}</span>
            <Link
              to={detailPath}
              className="inline-flex items-center gap-1 text-sm font-semibold text-forest-700 transition hover:gap-2 hover:text-forest-900"
            >
              Запознайте се с {animal.name}
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
}
