import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  AlertCircle,
  ArrowUpRight,
  Check,
  CheckCircle2,
  Clock,
  FileText,
  Inbox,
  XCircle,
} from "lucide-react";
import PetImage from "../components/PetImage";
import StatusBadge from "../components/StatusBadge";
import { api } from "../lib/api";
import { formatDate } from "../lib/format";

const STEP_TONES = {
  done: "bg-forest-600 text-white",
  current: "bg-sun-400 text-ink-900",
  upcoming: "bg-cream-200 text-ink-400",
  rejected: "bg-rose-500 text-white",
};

const STATUS_LABELS = {
  Approved: "Одобрено",
  Rejected: "Отхвърлено",
};

function ApplicationProgress({ status }) {
  const decided = status !== "Pending";
  const steps = [
    { label: "Подадено", tone: "done", icon: Check },
    { label: "В преглед", tone: decided ? "done" : "current", icon: decided ? Check : Clock },
    {
      label: decided ? STATUS_LABELS[status] || status : "Решение",
      tone: status === "Approved" ? "done" : status === "Rejected" ? "rejected" : "upcoming",
      icon: status === "Rejected" ? XCircle : status === "Approved" ? CheckCircle2 : Clock,
    },
  ];
  const lineTones = ["bg-forest-500", decided ? (status === "Rejected" ? "bg-rose-300" : "bg-forest-500") : "bg-cream-200"];

  return (
    <ol className="grid grid-cols-3 gap-2">
      {steps.map((step, index) => {
        const Icon = step.icon;
        return (
          <li key={step.label} className="relative flex flex-col items-center gap-2 text-center">
            {index > 0 && (
              <span
                className={`absolute right-1/2 top-4 h-0.5 w-full -translate-y-1/2 ${lineTones[index - 1]}`}
              />
            )}
            <span
              className={`relative z-10 grid h-8 w-8 place-items-center rounded-full ring-4 ring-white ${STEP_TONES[step.tone]}`}
            >
              <Icon className="h-4 w-4" />
            </span>
            <span
              className={`text-xs font-semibold ${
                step.tone === "upcoming" ? "text-ink-400" : "text-ink-700"
              }`}
            >
              {step.label}
            </span>
          </li>
        );
      })}
    </ol>
  );
}

function statusMessage(status) {
  if (status === "Pending") {
    return "Заявлението ви е подадено. Приютът скоро ще прегледа дома и опита ви.";
  }
  if (status === "Approved") {
    return "Поздравления! Заявлението ви е одобрено. Приютът ще се свърже с вас по имейл, за да уреди следващите стъпки.";
  }
  return "Това заявление не беше одобрено. Можете да изпратите ново заявление, ако любимецът все още е свободен.";
}

export default function MyApplicationsPage() {
  const location = useLocation();
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");

    api("/requests/mine")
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
  }, [location.key, reloadKey]);

  const pendingCount = requests.filter((request) => request.status === "Pending").length;
  const approvedCount = requests.filter((request) => request.status === "Approved").length;
  const rejectedCount = requests.filter((request) => request.status === "Rejected").length;

  const summary = [
    { label: "Общо изпратени", value: requests.length, icon: FileText, tone: "bg-cream-100 text-forest-700" },
    { label: "В преглед", value: pendingCount, icon: Clock, tone: "bg-sun-100 text-amber-700" },
    { label: "Одобрени", value: approvedCount, icon: CheckCircle2, tone: "bg-forest-100 text-forest-700" },
    { label: "Неодобрени", value: rejectedCount, icon: XCircle, tone: "bg-rose-50 text-rose-600" },
  ];

  return (
    <div className="container-page py-10 lg:py-14">
      <div>
        <p className="eyebrow">Пътят към осиновяването</p>
        <h1 className="mt-2 font-display text-4xl font-semibold tracking-tight text-ink-900 sm:text-5xl">
          Моите заявления
        </h1>
        <p className="mt-3 max-w-2xl text-ink-600">
          Следете статуса на всяко заявление за осиновяване, което сте изпратили. Ще поддържаме
          тази страница актуална, докато приютът преглежда заявленията ви.
        </p>
      </div>

      {!loading && !error && requests.length > 0 && (
        <div className="mt-7 grid grid-cols-2 gap-3 lg:grid-cols-4">
          {summary.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.label}
                className="flex items-center gap-3 rounded-2xl border border-cream-200 bg-white px-4 py-3.5"
              >
                <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl ${item.tone}`}>
                  <Icon className="h-4.5 w-4.5" />
                </span>
                <div>
                  <p className="font-display text-2xl font-semibold leading-none text-ink-900">
                    {item.value}
                  </p>
                  <p className="mt-1 text-xs font-medium text-ink-500">{item.label}</p>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <div className="mt-8 space-y-5">
        {loading ? (
          Array.from({ length: 2 }).map((_, index) => (
            <div key={index} className="card p-6">
              <div className="flex items-center gap-4">
                <div className="skeleton h-20 w-20 rounded-2xl" />
                <div className="flex-1 space-y-2">
                  <div className="skeleton h-6 w-40" />
                  <div className="skeleton h-4 w-56" />
                </div>
              </div>
              <div className="skeleton mt-6 h-10 w-full" />
              <div className="skeleton mt-4 h-24 w-full" />
            </div>
          ))
        ) : error ? (
          <div className="rounded-3xl border border-rose-100 bg-rose-50 px-6 py-14 text-center">
            <AlertCircle className="mx-auto h-10 w-10 text-rose-500" />
            <h2 className="mt-3 font-display text-2xl font-semibold text-ink-900">
              Не успяхме да заредим заявленията ви
            </h2>
            <p className="mx-auto mt-2 max-w-md text-sm text-ink-600">{error}</p>
            <button
              type="button"
              onClick={() => setReloadKey((key) => key + 1)}
              className="btn btn-primary mt-5"
            >
              Опитайте отново
            </button>
          </div>
        ) : requests.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-cream-300 bg-white px-6 py-16 text-center">
            <div className="mx-auto grid h-16 w-16 place-items-center rounded-3xl bg-forest-50 text-forest-600">
              <Inbox className="h-7 w-7" />
            </div>
            <h2 className="mt-4 font-display text-3xl font-semibold text-ink-900">
              Още няма заявления
            </h2>
            <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-ink-500">
              Когато изпратите заявление за осиновяване, можете да следите напредъка му точно тук.
            </p>
            <Link to="/" className="btn btn-primary mt-6">
              Разгледайте любимците
            </Link>
          </div>
        ) : (
          requests.map((request) => (
            <article key={request.id} className="card overflow-hidden">
              <div className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
                <div className="flex min-w-0 items-center gap-4">
                  <Link
                    to={`/animals/${request.animalId}`}
                    className="h-20 w-20 shrink-0 overflow-hidden rounded-2xl bg-cream-100"
                  >
                    <PetImage
                      src={request.animal?.imageUrl}
                      alt={request.animal?.name || "Любимец"}
                      className="h-full w-full object-cover"
                    />
                  </Link>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="font-display text-2xl font-semibold leading-tight text-ink-900">
                        <Link
                          to={`/animals/${request.animalId}`}
                          className="transition hover:text-forest-700"
                        >
                          {request.animal?.name || "Обява за любимец"}
                        </Link>
                      </h2>
                      <StatusBadge status={request.status} />
                    </div>
                    <p className="mt-1 text-sm text-ink-500">
                      {request.animal?.species || "Домашен любимец"} · Подадено на{" "}
                      {formatDate(request.createdAt)}
                    </p>
                    <p className="mt-1 text-xs text-ink-400">
                      Заявление №{String(request.id).padStart(4, "0")} · Обновено на{" "}
                      {formatDate(request.updatedAt)}
                    </p>
                  </div>
                </div>

                <Link
                  to={`/animals/${request.animalId}`}
                  className="btn btn-secondary btn-sm self-start sm:self-auto"
                >
                  Вижте обявата
                  <ArrowUpRight className="h-4 w-4" />
                </Link>
              </div>

              <div className="border-t border-cream-100 px-5 py-5 sm:px-6">
                <ApplicationProgress status={request.status} />
                <p className="mt-4 text-sm leading-relaxed text-ink-600">
                  {statusMessage(request.status)}
                </p>

                <div className="mt-4 grid gap-4 rounded-2xl bg-cream-50 p-4 sm:grid-cols-3">
                  <div>
                    <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-ink-500">
                      Жилище
                    </p>
                    <p className="mt-1.5 text-sm leading-relaxed text-ink-700">{request.housing}</p>
                  </div>
                  <div>
                    <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-ink-500">
                      Опит
                    </p>
                    <p className="mt-1.5 text-sm leading-relaxed text-ink-700">
                      {request.experience}
                    </p>
                  </div>
                  <div>
                    <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-ink-500">
                      Вашият коментар
                    </p>
                    <p className="mt-1.5 text-sm leading-relaxed text-ink-700">
                      {request.comment || "Няма предоставен коментар."}
                    </p>
                  </div>
                </div>
              </div>
            </article>
          ))
        )}
      </div>
    </div>
  );
}
