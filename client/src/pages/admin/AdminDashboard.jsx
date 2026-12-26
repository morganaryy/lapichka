import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  AlertCircle,
  ArrowRight,
  ClipboardList,
  Clock,
  Eye,
  HeartHandshake,
  PawPrint,
  Plus,
  TrendingUp,
  Users,
} from "lucide-react";
import PetImage from "../../components/PetImage";
import StatusBadge from "../../components/StatusBadge";
import { api } from "../../lib/api";
import { initials, timeAgo } from "../../lib/format";

const SPECIES_BAR_COLORS = {
  Куче: "bg-forest-500",
  Котка: "bg-clay-400",
  Заек: "bg-sun-400",
  Птица: "bg-sky-400",
  Хамстер: "bg-violet-400",
};

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [pendingRequests, setPendingRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");

    Promise.all([api("/stats"), api("/requests")])
      .then(([statsData, requestsData]) => {
        if (!active) return;
        setStats(statsData);
        setPendingRequests(requestsData.filter((request) => request.status === "Pending").slice(0, 4));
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

  if (loading) {
    return (
      <div>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <div key={index} className="card p-6">
              <div className="skeleton h-11 w-11 rounded-2xl" />
              <div className="skeleton mt-5 h-10 w-20" />
              <div className="skeleton mt-3 h-4 w-2/3" />
            </div>
          ))}
        </div>
        <div className="mt-6 grid gap-6 lg:grid-cols-2">
          <div className="card h-80 p-6">
            <div className="skeleton h-6 w-48" />
            <div className="mt-8 space-y-5">
              <div className="skeleton h-6 w-full" />
              <div className="skeleton h-6 w-5/6" />
              <div className="skeleton h-6 w-3/4" />
            </div>
          </div>
          <div className="card h-80 p-6">
            <div className="skeleton h-6 w-48" />
            <div className="mt-8 space-y-4">
              <div className="skeleton h-14 w-full" />
              <div className="skeleton h-14 w-full" />
              <div className="skeleton h-14 w-full" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error || !stats) {
    return (
      <div className="rounded-3xl border border-rose-100 bg-rose-50 px-6 py-14 text-center">
        <AlertCircle className="mx-auto h-10 w-10 text-rose-500" />
        <h2 className="mt-3 font-display text-2xl font-semibold text-ink-900">
          Не успяхме да заредим панела
        </h2>
        <p className="mx-auto mt-2 max-w-md text-sm text-ink-600">
          {error || "Моля, опитайте отново."}
        </p>
        <button
          type="button"
          onClick={() => setReloadKey((key) => key + 1)}
          className="btn btn-primary mt-5"
        >
          Опитайте отново
        </button>
      </div>
    );
  }

  const cards = [
    {
      label: "Публикувани животни",
      value: stats.totalAnimals,
      note: `${stats.availableAnimals} ${stats.availableAnimals === 1 ? "свободно" : "свободни"} в момента`,
      icon: PawPrint,
      tone: "bg-forest-100 text-forest-700",
    },
    {
      label: "Осиновени животни",
      value: stats.adoptedAnimals,
      note: stats.totalAnimals
        ? `${Math.round((stats.adoptedAnimals / stats.totalAnimals) * 100)}% от всички обяви`
        : "Още няма обяви",
      icon: HeartHandshake,
      tone: "bg-clay-100 text-clay-600",
    },
    {
      label: "Активни заявления",
      value: stats.activeApplications,
      note: `${stats.totalApplications} ${stats.totalApplications === 1 ? "общо получено" : "общо получени"}`,
      icon: ClipboardList,
      tone: "bg-sun-100 text-amber-700",
    },
    {
      label: "Регистрирани потребители",
      value: stats.totalUsers,
      note: `${stats.pendingUsers} ${stats.pendingUsers === 1 ? "чака" : "чакат"} одобрение`,
      icon: Users,
      tone: "bg-cream-100 text-forest-700",
    },
  ];

  const maxSpeciesCount = Math.max(...stats.adoptionsBySpecies.map((item) => item.count), 1);

  return (
    <div>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-ink-500">Бърза снимка на активността в PawHaven.</p>
        <div className="flex flex-wrap gap-2">
          <Link to="/admin/animals?new=1" className="btn btn-primary btn-sm">
            <Plus className="h-4 w-4" />
            Добавете животно
          </Link>
          <Link to="/admin/applications" className="btn btn-secondary btn-sm">
            <ClipboardList className="h-4 w-4" />
            Прегледайте заявленията
          </Link>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <div key={card.label} className="card p-5 sm:p-6">
              <div className="flex items-start justify-between gap-3">
                <p className="text-sm font-medium text-ink-500">{card.label}</p>
                <span className={`grid h-11 w-11 shrink-0 place-items-center rounded-2xl ${card.tone}`}>
                  <Icon className="h-5 w-5" />
                </span>
              </div>
              <p className="mt-4 font-display text-4xl font-semibold leading-none text-ink-900">
                {card.value}
              </p>
              <p className="mt-2 text-xs font-medium text-ink-500">{card.note}</p>
            </div>
          );
        })}
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <section className="card p-5 sm:p-6">
          <div className="flex items-center gap-3">
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-forest-50 text-forest-700">
              <TrendingUp className="h-5 w-5" />
            </span>
            <div>
              <h2 className="font-display text-2xl font-semibold text-ink-900">
                Осиновявания по вид
              </h2>
              <p className="text-sm text-ink-500">Откъде идват осиновените ви любимци.</p>
            </div>
          </div>

          {stats.adoptionsBySpecies.length === 0 ? (
            <p className="mt-8 rounded-2xl bg-cream-50 px-4 py-8 text-center text-sm text-ink-500">
              Още няма записани осиновявания.
            </p>
          ) : (
            <div className="mt-6 space-y-5">
              {stats.adoptionsBySpecies.map((item) => (
                <div key={item.species}>
                  <div className="flex items-center justify-between gap-3 text-sm">
                    <span className="font-medium text-ink-700">{item.species}</span>
                    <span className="text-ink-500">
                      {item.count} {item.count === 1 ? "осиновено" : "осиновени"}
                    </span>
                  </div>
                  <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-cream-100">
                    <div
                      className={`h-full rounded-full ${SPECIES_BAR_COLORS[item.species] || "bg-forest-300"}`}
                      style={{ width: `${Math.max((item.count / maxSpeciesCount) * 100, 6)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}

          <p className="mt-6 border-t border-cream-100 pt-4 text-xs text-ink-500">
            Общо {stats.adoptedAnimals} {stats.adoptedAnimals === 1 ? "осиновяване" : "осиновявания"}{" "}
            от всички видове.
          </p>
        </section>

        <section className="card p-5 sm:p-6">
          <div className="flex items-center gap-3">
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-clay-50 text-clay-600">
              <Eye className="h-5 w-5" />
            </span>
            <div>
              <h2 className="font-display text-2xl font-semibold text-ink-900">Най-гледани любимци</h2>
              <p className="text-sm text-ink-500">Обявите, които привличат най-много внимание.</p>
            </div>
          </div>

          {stats.mostViewed.length === 0 ? (
            <p className="mt-8 rounded-2xl bg-cream-50 px-4 py-8 text-center text-sm text-ink-500">
              Още няма обяви.
            </p>
          ) : (
            <div className="mt-5 space-y-1">
              {stats.mostViewed.map((animal, index) => (
                <Link
                  key={animal.id}
                  to={`/animals/${animal.id}`}
                  className="-mx-2 flex items-center gap-3 rounded-2xl p-2 transition hover:bg-cream-50"
                >
                  <span className="w-6 shrink-0 text-center font-display text-lg font-semibold text-ink-400">
                    {index + 1}
                  </span>
                  <div className="h-12 w-12 shrink-0 overflow-hidden rounded-xl bg-cream-100">
                    <PetImage
                      src={animal.imageUrl}
                      alt={animal.name}
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-ink-900">{animal.name}</p>
                    <p className="truncate text-xs text-ink-500">{animal.species}</p>
                  </div>
                  <StatusBadge status={animal.status} />
                  <span className="inline-flex w-16 shrink-0 items-center justify-end gap-1.5 text-sm font-semibold text-ink-700">
                    <Eye className="h-4 w-4 text-ink-400" />
                    {animal.views}
                  </span>
                </Link>
              ))}
            </div>
          )}
        </section>
      </div>

      <section className="card mt-6 p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-sun-100 text-amber-700">
              <Clock className="h-5 w-5" />
            </span>
            <div>
              <h2 className="font-display text-2xl font-semibold text-ink-900">
                Заявления в изчакване
              </h2>
              <p className="text-sm text-ink-500">Заявки, които чакат решение.</p>
            </div>
          </div>
          <Link
            to="/admin/applications"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-forest-700 transition hover:text-forest-900"
          >
            Вижте всички заявления
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {pendingRequests.length === 0 ? (
          <p className="mt-6 rounded-2xl bg-cream-50 px-4 py-8 text-center text-sm text-ink-500">
            Всичко е прегледано — няма заявления в изчакване.
          </p>
        ) : (
          <div className="mt-5 space-y-2">
            {pendingRequests.map((request) => (
              <div
                key={request.id}
                className="flex flex-col gap-3 rounded-2xl bg-cream-50 p-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-forest-600 text-xs font-bold text-cream-50">
                    {initials(request.applicant?.firstName, request.applicant?.lastName)}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-ink-900">
                      {request.applicant
                        ? `${request.applicant.firstName} ${request.applicant.lastName}`
                        : "Неизвестен кандидат"}
                      <span className="font-normal text-ink-500">
                        {" "}
                        иска да осинови {request.animal?.name || "любимец"}
                      </span>
                    </p>
                    <p className="mt-0.5 text-xs text-ink-500">
                      {request.applicant?.email || "Няма имейл"} · {timeAgo(request.createdAt)}
                    </p>
                  </div>
                </div>
                <Link to="/admin/applications" className="btn btn-secondary btn-sm shrink-0 self-start sm:self-auto">
                  Преглед
                </Link>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
