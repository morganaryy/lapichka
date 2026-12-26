import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  AlertCircle,
  CalendarDays,
  Check,
  Inbox,
  Mail,
  RotateCcw,
  X,
} from "lucide-react";
import ConfirmDialog from "../../components/ConfirmDialog";
import PetImage from "../../components/PetImage";
import StatusBadge from "../../components/StatusBadge";
import { useToast } from "../../context/ToastContext";
import { api } from "../../lib/api";
import { formatDate, fullName, initials, timeAgo } from "../../lib/format";

const TABS = [
  { value: "all", label: "Всички" },
  { value: "Pending", label: "В изчакване" },
  { value: "Approved", label: "Одобрени" },
  { value: "Rejected", label: "Отхвърлени" },
];

const EMPTY_TITLES = {
  all: "Още няма заявления",
  Pending: "Няма заявления в изчакване",
  Approved: "Няма одобрени заявления",
  Rejected: "Няма отхвърлени заявления",
};

export default function AdminApplications() {
  const { notify } = useToast();
  const location = useLocation();

  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);
  const [tab, setTab] = useState("all");

  const [decisionTarget, setDecisionTarget] = useState(null);
  const [deciding, setDeciding] = useState(false);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");

    api("/requests")
      .then((data) => {
        if (active) setRequests(data);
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
  }, [reloadKey, location.key]);

  const counts = {
    all: requests.length,
    Pending: requests.filter((request) => request.status === "Pending").length,
    Approved: requests.filter((request) => request.status === "Approved").length,
    Rejected: requests.filter((request) => request.status === "Rejected").length,
  };

  const filteredRequests = requests.filter(
    (request) => tab === "all" || request.status === tab,
  );

  async function handleConfirmDecision() {
    if (!decisionTarget) return;
    const { request, status } = decisionTarget;
    setDeciding(true);

    try {
      const updated = await api(`/requests/${request.id}/status`, {
        method: "PATCH",
        body: { status },
      });

      setRequests((current) =>
        current.map((item) => {
          if (item.id === updated.id) return updated;
          if (
            status === "Approved" &&
            item.animalId === updated.animalId &&
            item.status === "Pending"
          ) {
            return { ...item, status: "Rejected", updatedAt: updated.updatedAt };
          }
          return item;
        }),
      );

      const animalName = updated.animal?.name || request.animal?.name || "любимеца";
      if (status === "Approved") {
        notify(
          `${animalName} е осиновено! Заявлението беше одобрено, а останалите заявления в изчакване за ${animalName} бяха отхвърлени.`,
        );
      } else {
        notify(`Заявлението за ${animalName} беше отхвърлено.`);
      }
      setDecisionTarget(null);
    } catch (err) {
      notify(err.message, "error");
    } finally {
      setDeciding(false);
    }
  }

  return (
    <div>
      <div className="card flex flex-col gap-4 p-4 sm:p-5 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap gap-1.5 rounded-full bg-cream-50 p-1.5">
          {TABS.map((item) => (
            <button
              key={item.value}
              type="button"
              onClick={() => setTab(item.value)}
              className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-sm font-semibold transition ${
                tab === item.value
                  ? "bg-white text-forest-800 shadow-sm ring-1 ring-cream-200"
                  : "text-ink-600 hover:text-ink-900"
              }`}
            >
              {item.label}
              <span className="text-xs font-medium text-ink-400">{counts[item.value]}</span>
            </button>
          ))}
        </div>
        <p className="text-sm text-ink-500">
          Одобряването на заявление отбелязва любимеца като осиновен и автоматично затваря другите
          заявления в изчакване за него.
        </p>
      </div>

      <div className="mt-6 space-y-4">
        {loading ? (
          Array.from({ length: 3 }).map((_, index) => (
            <div key={index} className="card p-5 sm:p-6">
              <div className="flex items-center gap-4">
                <div className="skeleton h-20 w-24 shrink-0" />
                <div className="flex-1 space-y-2.5">
                  <div className="skeleton h-6 w-48" />
                  <div className="skeleton h-4 w-64" />
                  <div className="skeleton h-4 w-40" />
                </div>
              </div>
              <div className="skeleton mt-5 h-24 w-full" />
            </div>
          ))
        ) : error ? (
          <div className="rounded-3xl border border-rose-100 bg-rose-50 px-6 py-14 text-center">
            <AlertCircle className="mx-auto h-10 w-10 text-rose-500" />
            <h2 className="mt-3 font-display text-2xl font-semibold text-ink-900">
              Не успяхме да заредим заявленията
            </h2>
            <p className="mx-auto mt-2 max-w-md text-sm text-ink-600">{error}</p>
            <button
              type="button"
              onClick={() => setReloadKey((key) => key + 1)}
              className="btn btn-primary mt-5"
            >
              <RotateCcw className="h-4 w-4" />
              Опитайте отново
            </button>
          </div>
        ) : filteredRequests.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-cream-300 bg-white px-6 py-16 text-center">
            <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-cream-100 text-forest-600">
              <Inbox className="h-6 w-6" />
            </div>
            <h2 className="mt-4 font-display text-2xl font-semibold text-ink-900">
              {EMPTY_TITLES[tab] || EMPTY_TITLES.all}
            </h2>
            <p className="mx-auto mt-2 max-w-md text-sm text-ink-500">
              {tab === "all"
                ? "Когато някой изпрати заявление за осиновяване, то ще се появи тук за преглед."
                : "Опитайте друг раздел за статус, за да видите останалите заявления."}
            </p>
          </div>
        ) : (
          filteredRequests.map((request) => {
            const applicant = request.applicant;
            const animal = request.animal;
            const isPending = request.status === "Pending";

            return (
              <article key={request.id} className="card overflow-hidden">
                <div className="flex flex-col gap-4 p-5 sm:flex-row sm:items-start sm:justify-between sm:p-6">
                  <div className="flex min-w-0 items-start gap-4">
                    <Link
                      to={animal ? `/animals/${animal.id}` : "/admin/animals"}
                      className="h-20 w-24 shrink-0 overflow-hidden rounded-2xl bg-cream-100"
                    >
                      <PetImage
                        src={animal?.imageUrl}
                        alt={animal?.name || "Любимец"}
                        className="h-full w-full object-cover"
                      />
                    </Link>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="font-display text-2xl font-semibold leading-tight text-ink-900">
                          {animal ? (
                            <Link
                              to={`/animals/${animal.id}`}
                              className="transition hover:text-forest-700"
                            >
                              {animal.name}
                            </Link>
                          ) : (
                            "Изтрита обява"
                          )}
                        </h2>
                        <StatusBadge status={request.status} />
                      </div>
                      <p className="mt-1 text-sm text-ink-500">
                        {animal ? `${animal.species} · ${animal.breed}` : "Обявата вече не съществува"}
                      </p>

                      <div className="mt-3 flex items-center gap-2.5">
                        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-forest-600 text-xs font-bold text-cream-50">
                          {initials(applicant?.firstName, applicant?.lastName)}
                        </span>
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-ink-900">
                            {applicant ? fullName(applicant) : "Изтрит потребител"}
                          </p>
                          <p className="flex items-center gap-1.5 truncate text-xs text-ink-500">
                            <Mail className="h-3 w-3 shrink-0" />
                            {applicant?.email || "Няма записан имейл"}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="flex shrink-0 flex-col items-start gap-2 sm:items-end">
                    <p className="flex items-center gap-1.5 text-xs text-ink-500">
                      <CalendarDays className="h-3.5 w-3.5" />
                      Подадено на {formatDate(request.createdAt)} · {timeAgo(request.createdAt)}
                    </p>
                    <p className="text-xs text-ink-400">
                      Заявление №{String(request.id).padStart(4, "0")}
                    </p>

                    {isPending && (
                      <div className="mt-2 flex w-full flex-wrap gap-2 sm:w-auto">
                        <button
                          type="button"
                          onClick={() => setDecisionTarget({ request, status: "Approved" })}
                          className="btn btn-primary btn-sm flex-1 sm:flex-none"
                        >
                          <Check className="h-3.5 w-3.5" />
                          Одобрете
                        </button>
                        <button
                          type="button"
                          onClick={() => setDecisionTarget({ request, status: "Rejected" })}
                          className="btn btn-sm border border-rose-200 bg-white text-rose-600 hover:bg-rose-50 flex-1 sm:flex-none"
                        >
                          <X className="h-3.5 w-3.5" />
                          Отхвърлете
                        </button>
                      </div>
                    )}
                    {request.status === "Approved" && (
                      <p className="inline-flex items-center gap-1.5 text-xs font-medium text-forest-700">
                        <Check className="h-3.5 w-3.5" />
                        Решено на {formatDate(request.updatedAt)}
                      </p>
                    )}
                    {request.status === "Rejected" && (
                      <p className="inline-flex items-center gap-1.5 text-xs font-medium text-rose-600">
                        <X className="h-3.5 w-3.5" />
                        Решено на {formatDate(request.updatedAt)}
                      </p>
                    )}
                  </div>
                </div>

                <div className="grid gap-3 border-t border-cream-100 bg-cream-50/60 px-5 py-5 sm:grid-cols-3 sm:px-6">
                  <div className="rounded-2xl bg-white p-4 ring-1 ring-cream-100">
                    <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-ink-500">
                      Жилище
                    </p>
                    <p className="mt-1.5 text-sm leading-relaxed text-ink-700">{request.housing}</p>
                  </div>
                  <div className="rounded-2xl bg-white p-4 ring-1 ring-cream-100">
                    <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-ink-500">
                      Опит
                    </p>
                    <p className="mt-1.5 text-sm leading-relaxed text-ink-700">
                      {request.experience}
                    </p>
                  </div>
                  <div className="rounded-2xl bg-white p-4 ring-1 ring-cream-100">
                    <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-ink-500">
                      Коментар на кандидата
                    </p>
                    <p className="mt-1.5 text-sm leading-relaxed text-ink-700">
                      {request.comment || "Няма предоставен коментар."}
                    </p>
                  </div>
                </div>
              </article>
            );
          })
        )}
      </div>

      <ConfirmDialog
        open={Boolean(decisionTarget)}
        title={
          decisionTarget?.status === "Approved"
            ? `Да одобрим ли осиновяването на ${decisionTarget?.request.animal?.name || "този любимец"}?`
            : "Да отхвърлим ли това заявление?"
        }
        message={
          decisionTarget?.status === "Approved"
            ? `Одобряването на тази заявка отбелязва ${decisionTarget?.request.animal?.name || "любимеца"} като осиновен и автоматично отхвърля всички други заявления в изчакване за същото животно.`
            : "Кандидатът ще види, че тази заявка не е одобрена. Той може да подаде нова заявка по-късно, ако любимецът все още е свободен."
        }
        confirmLabel={decisionTarget?.status === "Approved" ? "Одобрете заявлението" : "Отхвърлете заявлението"}
        tone={decisionTarget?.status === "Approved" ? "primary" : "danger"}
        loading={deciding}
        onConfirm={handleConfirmDecision}
        onClose={() => {
          if (!deciding) setDecisionTarget(null);
        }}
      />
    </div>
  );
}
