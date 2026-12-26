import { Link } from "react-router-dom";
import { AlertCircle, Heart } from "lucide-react";
import AnimalCard from "../components/AnimalCard";
import { useFavorites } from "../hooks/useFavorites";

export default function FavoritesPage() {
  const { favorites, favoriteIds, loading, error, reload, toggleFavorite } = useFavorites();

  return (
    <div className="container-page py-10 lg:py-14">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="eyebrow">Запазени с обич</p>
          <h1 className="mt-2 font-display text-4xl font-semibold tracking-tight text-ink-900 sm:text-5xl">
            Любимите ви
          </h1>
          <p className="mt-3 max-w-xl text-ink-600">
            Следете любимците, които са ви привлекли вниманието. Премахнете някого по всяко време
            или отворете обявата, за да започнете заявление за осиновяване.
          </p>
        </div>
        {!loading && !error && favorites.length > 0 && (
          <span className="inline-flex items-center gap-2 self-start rounded-full bg-white px-4 py-2 text-sm font-medium text-ink-700 ring-1 ring-cream-200 sm:self-auto">
            <Heart className="h-4 w-4 fill-clay-500 text-clay-500" />
            {favorites.length} {favorites.length === 1 ? "запазен любимец" : "запазени любимци"}
          </span>
        )}
      </div>

      <div className="mt-8">
        {loading ? (
          <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
            {Array.from({ length: 3 }).map((_, index) => (
              <div key={index} className="overflow-hidden rounded-3xl border border-cream-200 bg-white">
                <div className="skeleton aspect-[4/3] rounded-none" />
                <div className="space-y-3 p-5">
                  <div className="skeleton h-7 w-1/2" />
                  <div className="skeleton h-4 w-1/3" />
                  <div className="skeleton h-8 w-3/4" />
                </div>
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="rounded-3xl border border-rose-100 bg-rose-50 px-6 py-14 text-center">
            <AlertCircle className="mx-auto h-10 w-10 text-rose-500" />
            <h2 className="mt-3 font-display text-2xl font-semibold text-ink-900">
              Не успяхме да заредим любимите ви
            </h2>
            <p className="mx-auto mt-2 max-w-md text-sm text-ink-600">{error}</p>
            <button type="button" onClick={reload} className="btn btn-primary mt-5">
              Опитайте отново
            </button>
          </div>
        ) : favorites.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-cream-300 bg-white px-6 py-16 text-center">
            <div className="mx-auto grid h-16 w-16 place-items-center rounded-3xl bg-clay-50 text-clay-500">
              <Heart className="h-7 w-7" />
            </div>
            <h2 className="mt-4 font-display text-3xl font-semibold text-ink-900">
              Още няма любими
            </h2>
            <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-ink-500">
              Натиснете сърцето на някой любимец, за да го запазите тук. Ще го чакат, когато се
              върнете.
            </p>
            <Link to="/" className="btn btn-primary mt-6">
              Разгледайте любимците
            </Link>
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
            {favorites.map((animal) => (
              <AnimalCard
                key={animal.id}
                animal={animal}
                isFavorite={favoriteIds.has(animal.id)}
                onToggleFavorite={toggleFavorite}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
