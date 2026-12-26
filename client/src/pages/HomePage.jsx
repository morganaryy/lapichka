import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate, useSearchParams } from "react-router-dom";
import {
  AlertCircle,
  ArrowRight,
  HeartHandshake,
  Home,
  RotateCcw,
  Search,
  SlidersHorizontal,
  Sparkles,
} from "lucide-react";
import AnimalCard from "../components/AnimalCard";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { useFavorites } from "../hooks/useFavorites";
import { api } from "../lib/api";
import { AGE_GROUPS, ageGroup } from "../lib/format";

const FILTER_KEYS = ["q", "species", "breed", "gender", "age", "size", "status"];

const STEPS = [
  {
    icon: Search,
    title: "Разгледайте и открийте",
    text: "Разглеждайте спасени животни и филтрирайте по вид, порода, възраст, размер и още.",
  },
  {
    icon: HeartHandshake,
    title: "Изпратете заявка",
    text: "Разкажете на приюта за дома си, опита си и защо сте подходящ избор.",
  },
  {
    icon: Home,
    title: "Посрещнете го у дома",
    text: "След като заявлението ви бъде одобрено, уговорете среща и вземете любимеца си у дома.",
  },
];

function FilterSelect({ label, value, onChange, options, allLabel }) {
  const id = `filter-${label.toLowerCase()}`;

  return (
    <div>
      <label
        htmlFor={id}
        className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.12em] text-ink-500"
      >
        {label}
      </label>
      <select
        id={id}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="input select py-2.5 text-sm"
      >
        <option value="">{allLabel}</option>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </div>
  );
}

export default function HomePage() {
  const { user } = useAuth();
  const { notify } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();
  const { favoriteIds, toggleFavorite } = useFavorites();

  const [animals, setAnimals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);
  const [showFilters, setShowFilters] = useState(false);

  const filters = {
    q: searchParams.get("q") || "",
    species: searchParams.get("species") || "",
    breed: searchParams.get("breed") || "",
    gender: searchParams.get("gender") || "",
    age: searchParams.get("age") || "",
    size: searchParams.get("size") || "",
    status: searchParams.get("status") || "",
    sort: searchParams.get("sort") || "newest",
  };

  const activeCount = FILTER_KEYS.filter((key) => filters[key]).length;

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");

    api("/animals")
      .then((data) => {
        if (active) setAnimals(data);
      })
      .catch((err) => {
        if (active) setError(err.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [reloadKey]);

  function updateFilter(key, value) {
    const next = new URLSearchParams(searchParams);
    const defaultValue = key === "sort" ? "newest" : "";

    if (value && value !== defaultValue) next.set(key, value);
    else next.delete(key);

    if (key === "species") next.delete("breed");

    setSearchParams(next, { replace: true });
  }

  function clearFilters() {
    const next = new URLSearchParams();
    if (filters.sort !== "newest") next.set("sort", filters.sort);
    setSearchParams(next, { replace: true });
  }

  function retry() {
    setReloadKey((key) => key + 1);
  }

  function handleToggleFavorite(animal) {
    if (!user) {
      notify("Влезте в профила си, за да запазвате любими животни.", "info");
      navigate("/login", { state: { from: `${location.pathname}${location.search}` } });
      return;
    }
    toggleFavorite(animal);
  }

  const speciesOptions = [...new Set(animals.map((animal) => animal.species))]
    .sort((a, b) => a.localeCompare(b))
    .map((value) => ({ value, label: value }));

  const breedOptions = [
    ...new Set(
      animals
        .filter((animal) => !filters.species || animal.species === filters.species)
        .map((animal) => animal.breed),
    ),
  ]
    .sort((a, b) => a.localeCompare(b))
    .map((value) => ({ value, label: value }));

  const search = filters.q.trim().toLowerCase();

  const filteredAnimals = animals
    .filter((animal) => {
      if (filters.species && animal.species !== filters.species) return false;
      if (filters.breed && animal.breed !== filters.breed) return false;
      if (filters.gender && animal.gender !== filters.gender) return false;
      if (filters.size && animal.size !== filters.size) return false;
      if (filters.status && animal.status !== filters.status) return false;
      if (filters.age && ageGroup(animal.age) !== filters.age) return false;

      if (search) {
        const haystack = [
          animal.name,
          animal.species,
          animal.breed,
          animal.colors,
          animal.description,
        ]
          .join(" ")
          .toLowerCase();
        if (!haystack.includes(search)) return false;
      }

      return true;
    })
    .sort((a, b) => {
      if (filters.sort === "oldest") return new Date(a.publishedAt) - new Date(b.publishedAt);
      if (filters.sort === "views") return b.views - a.views;
      if (filters.sort === "name") return a.name.localeCompare(b.name);
      return new Date(b.publishedAt) - new Date(a.publishedAt);
    });

  const total = animals.length;
  const available = animals.filter((animal) => animal.status === "Available").length;
  const adopted = animals.filter((animal) => animal.status === "Adopted").length;

  return (
    <>
      <section className="relative overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-24 top-10 h-72 w-72 rounded-full bg-forest-100/70 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 top-0 h-96 w-96 rounded-full bg-sun-100 blur-3xl"
        />

        <div className="container-page relative grid items-center gap-12 py-12 lg:grid-cols-[1.05fr_0.95fr] lg:gap-10 lg:py-20">
          <div className="animate-fade-up">
            <h1 className="mt-6 font-display text-[2.75rem] font-semibold leading-[1.04] tracking-tight text-ink-900 sm:text-6xl xl:text-7xl">
              Намерете своя <span className="italic text-forest-600">нов най-добър</span> приятел.
            </h1>
            <p className="mt-6 max-w-xl text-base leading-relaxed text-ink-600 sm:text-lg">
              Запознайте се със спасени кучета, котки, зайци и малки любимци от местни приюти.
              Запазете тези, които ви спечелят сърцето, и изпратете заявление за осиновяване за
              минути.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <a href="#available" className="btn btn-primary btn-lg">
                Разгледайте любимците
                <ArrowRight className="h-4.5 w-4.5" />
              </a>
              {!user && (
                <Link to="/register" className="btn btn-secondary btn-lg">
                  Създайте профил
                </Link>
              )}
              {user?.role === "user" && (
                <Link to="/applications" className="btn btn-secondary btn-lg">
                  Следете заявленията си
                </Link>
              )}
            </div>

            <dl className="mt-10 flex flex-wrap gap-x-10 gap-y-4">
              <div>
                <dt className="text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-500">
                  Публикувани любимци
                </dt>
                <dd className="mt-1 font-display text-3xl font-semibold text-ink-900">
                  {loading ? "…" : total}
                </dd>
              </div>
              <div>
                <dt className="text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-500">
                  Търсят дом
                </dt>
                <dd className="mt-1 font-display text-3xl font-semibold text-forest-700">
                  {loading ? "…" : available}
                </dd>
              </div>
              <div>
                <dt className="text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-500">
                  Вече осиновени
                </dt>
                <dd className="mt-1 font-display text-3xl font-semibold text-clay-600">
                  {loading ? "…" : adopted}
                </dd>
              </div>
            </dl>
          </div>

          <div className="relative mx-auto h-[420px] w-full max-w-[520px] animate-fade-up sm:h-[500px] lg:h-[560px]">
            <div className="absolute inset-x-6 bottom-4 top-8 rounded-[3rem] bg-forest-100/70" />
            <div className="absolute right-0 top-0 h-[82%] w-[78%] overflow-hidden rounded-[2.5rem] border-4 border-cream-50 shadow-[var(--shadow-soft)]">
              <img
                src="/images/pets/bella-1.jpg"
                alt="Бела, златист ретрийвър, който чака дом"
                className="h-full w-full object-cover"
              />
            </div>
            <div className="absolute bottom-0 left-0 h-[46%] w-[48%] overflow-hidden rounded-[2rem] border-4 border-cream-50 shadow-[var(--shadow-soft)]">
              <img
                src="/images/pets/milo-1.jpg"
                alt="Мило, оранжев тигров котарак"
                className="h-full w-full object-cover"
              />
            </div>

            <div className="absolute left-2 top-6 rounded-2xl bg-white/95 px-4 py-3 shadow-[var(--shadow-card)] backdrop-blur sm:left-6">
              <div className="flex items-center gap-3">
                <span className="grid h-10 w-10 place-items-center rounded-full bg-clay-100 text-clay-600">
                  <HeartHandshake className="h-5 w-5" />
                </span>
                <div>
                  <p className="text-xs font-medium text-ink-500">Вече осиновени</p>
                  <p className="font-display text-xl font-semibold leading-tight text-ink-900">
                    {loading ? "…" : adopted} и още
                  </p>
                </div>
              </div>
            </div>

            <div className="absolute bottom-6 right-1 rounded-2xl bg-forest-700 px-4 py-3 text-cream-50 shadow-[var(--shadow-soft)] sm:right-4">
              <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-forest-100/80">
                Търсят дом
              </p>
              <p className="mt-1 font-display text-xl font-semibold leading-tight">
                {loading ? "…" : available}{" "}
                {available === 1 ? "свободен любимец" : "свободни любимци"}
              </p>
            </div>
          </div>
        </div>
      </section>

      <section id="available" className="container-page scroll-mt-24 py-10 lg:py-14">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="eyebrow">Осиновете, не купувайте</p>
            <h2 className="mt-2 font-display text-4xl font-semibold tracking-tight text-ink-900 sm:text-5xl">
              Любимци, които търсят дом
            </h2>
            <p className="mt-3 max-w-2xl text-ink-600">
              Филтрирайте по вид, порода, възраст, размер и още, за да намерите приятел, който
              подхожда на начина ви на живот.
            </p>
          </div>
          <p className="shrink-0 text-sm text-ink-500">
            <span className="font-semibold text-ink-900">{loading ? "…" : filteredAnimals.length}</span>{" "}
            от {animals.length} {animals.length === 1 ? "любимец" : "любимци"}
          </p>
        </div>

        <div className="mt-8 rounded-[2rem] border border-cream-200 bg-white p-4 shadow-[var(--shadow-card)] sm:p-5">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-4 top-1/2 h-4.5 w-4.5 -translate-y-1/2 text-ink-400" />
              <input
                type="search"
                value={filters.q}
                onChange={(event) => updateFilter("q", event.target.value)}
                placeholder="Търсете по име, порода или цвят..."
                className="input pl-11"
                aria-label="Търсене на животни"
              />
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setShowFilters((open) => !open)}
                className="btn btn-secondary flex-1 lg:hidden"
                aria-expanded={showFilters}
              >
                <SlidersHorizontal className="h-4 w-4" />
                Филтри
                {activeCount > 0 && (
                  <span className="grid h-5 min-w-5 place-items-center rounded-full bg-forest-600 px-1 text-[10px] font-bold text-white">
                    {activeCount}
                  </span>
                )}
              </button>

              <div className="flex items-center gap-2">
                <label
                  htmlFor="sort"
                  className="hidden text-[11px] font-semibold uppercase tracking-[0.12em] text-ink-500 sm:block"
                >
                  Сортиране
                </label>
                <select
                  id="sort"
                  value={filters.sort}
                  onChange={(event) => updateFilter("sort", event.target.value)}
                  className="input select w-auto py-2.5 text-sm"
                >
                  <option value="newest">Най-нови първо</option>
                  <option value="oldest">Най-стари първо</option>
                  <option value="views">Най-гледани</option>
                  <option value="name">Име А–Я</option>
                </select>
              </div>
            </div>
          </div>

          <div
            className={`${
              showFilters ? "grid" : "hidden"
            } mt-4 gap-3 border-t border-cream-100 pt-4 sm:grid-cols-2 lg:grid lg:grid-cols-6`}
          >
            <FilterSelect
              label="Вид"
              value={filters.species}
              onChange={(value) => updateFilter("species", value)}
              options={speciesOptions}
              allLabel="Всички видове"
            />
            <FilterSelect
              label="Порода"
              value={filters.breed}
              onChange={(value) => updateFilter("breed", value)}
              options={breedOptions}
              allLabel="Всички породи"
            />
            <FilterSelect
              label="Пол"
              value={filters.gender}
              onChange={(value) => updateFilter("gender", value)}
              options={[
                { value: "Female", label: "Женски" },
                { value: "Male", label: "Мъжки" },
              ]}
              allLabel="Всеки пол"
            />
            <FilterSelect
              label="Възраст"
              value={filters.age}
              onChange={(value) => updateFilter("age", value)}
              options={AGE_GROUPS}
              allLabel="Всяка възраст"
            />
            <FilterSelect
              label="Размер"
              value={filters.size}
              onChange={(value) => updateFilter("size", value)}
              options={[
                { value: "Small", label: "Малък" },
                { value: "Medium", label: "Среден" },
                { value: "Large", label: "Голям" },
              ]}
              allLabel="Всеки размер"
            />
            <FilterSelect
              label="Статус"
              value={filters.status}
              onChange={(value) => updateFilter("status", value)}
              options={[
                { value: "Available", label: "Свободно" },
                { value: "Adopted", label: "Осиновено" },
              ]}
              allLabel="Всеки статус"
            />
          </div>

          {activeCount > 0 && (
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-cream-100 pt-4 text-sm text-ink-500">
              <span>
                {activeCount} {activeCount === 1 ? "активен филтър" : "активни филтъра"}
              </span>
              <button
                type="button"
                onClick={clearFilters}
                className="inline-flex items-center gap-1.5 font-semibold text-forest-700 transition hover:text-forest-900"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Изчистете всички филтри
              </button>
            </div>
          )}
        </div>

        {loading ? (
          <div className="mt-8 grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
            {Array.from({ length: 6 }).map((_, index) => (
              <div
                key={index}
                className="overflow-hidden rounded-3xl border border-cream-200 bg-white"
              >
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
          <div className="mt-8 rounded-3xl border border-rose-100 bg-rose-50 px-6 py-14 text-center">
            <AlertCircle className="mx-auto h-10 w-10 text-rose-500" />
            <h3 className="mt-3 font-display text-2xl font-semibold text-ink-900">
              Не успяхме да заредим любимците
            </h3>
            <p className="mx-auto mt-2 max-w-md text-sm text-ink-600">{error}</p>
            <button type="button" onClick={retry} className="btn btn-primary mt-5">
              Опитайте отново
            </button>
          </div>
        ) : filteredAnimals.length === 0 ? (
          <div className="mt-8 rounded-3xl border border-dashed border-cream-300 bg-white px-6 py-16 text-center">
            <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-cream-100 text-forest-600">
              <Search className="h-6 w-6" />
            </div>
            <h3 className="mt-4 font-display text-2xl font-semibold text-ink-900">
              Няма любимци, отговарящи на филтрите
            </h3>
            <p className="mx-auto mt-2 max-w-md text-sm text-ink-500">
              Опитайте с друга дума за търсене или изчистете няколко филтъра, за да видите още
              приятели.
            </p>
            <button type="button" onClick={clearFilters} className="btn btn-primary mt-6">
              Изчистете всички филтри
            </button>
          </div>
        ) : (
          <div className="mt-8 grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
            {filteredAnimals.map((animal) => (
              <AnimalCard
                key={animal.id}
                animal={animal}
                isFavorite={favoriteIds.has(animal.id)}
                onToggleFavorite={user?.role === "admin" ? undefined : handleToggleFavorite}
              />
            ))}
          </div>
        )}
      </section>
    </>
  );
}
