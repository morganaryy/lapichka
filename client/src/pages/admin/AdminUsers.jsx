import { useEffect, useState } from "react";
import {
  AlertCircle,
  Check,
  MapPin,
  RotateCcw,
  Search,
  ShieldCheck,
  Trash2,
  UserCheck,
  UserX,
} from "lucide-react";
import ConfirmDialog from "../../components/ConfirmDialog";
import StatusBadge from "../../components/StatusBadge";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import { api } from "../../lib/api";
import { formatDate, fullName, initials } from "../../lib/format";

const TABS = [
  { value: "all", label: "Всички потребители" },
  { value: "pending", label: "В изчакване" },
  { value: "active", label: "Активни" },
  { value: "rejected", label: "Отхвърлени" },
];

export default function AdminUsers() {
  const { user: currentUser, updateUser } = useAuth();
  const { notify } = useToast();

  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);
  const [tab, setTab] = useState("all");
  const [search, setSearch] = useState("");
  const [busyId, setBusyId] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [confirmAction, setConfirmAction] = useState(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");

    api("/users")
      .then((data) => {
        if (active) setUsers(data);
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

  const counts = {
    all: users.length,
    pending: users.filter((user) => user.status === "pending").length,
    active: users.filter((user) => user.status === "active").length,
    rejected: users.filter((user) => user.status === "rejected").length,
  };

  const query = search.trim().toLowerCase();
  const filteredUsers = users.filter((user) => {
    if (tab !== "all" && user.status !== tab) return false;
    if (!query) return true;
    return [user.firstName, user.lastName, user.email, user.city]
      .join(" ")
      .toLowerCase()
      .includes(query);
  });

  function replaceUser(updated) {
    setUsers((current) => current.map((user) => (user.id === updated.id ? updated : user)));
    if (updated.id === currentUser.id) updateUser(updated);
  }

  async function setStatus(user, status) {
    setBusyId(user.id);
    try {
      const data = await api(`/users/${user.id}/status`, {
        method: "PATCH",
        body: { status },
      });
      replaceUser(data.user);
      if (status === "active") {
        notify(
          user.status === "pending"
            ? `Профилът на ${fullName(user)} е одобрен и вече може да влезе.`
            : `Профилът на ${fullName(user)} е активиран отново.`,
        );
      } else {
        notify(`Профилът на ${fullName(user)} е отхвърлен и потребителят е излязъл.`);
      }
    } catch (err) {
      notify(err.message, "error");
    } finally {
      setBusyId(null);
    }
  }

  async function toggleRole(user) {
    const nextRole = user.role === "admin" ? "user" : "admin";
    setBusyId(user.id);
    try {
      const data = await api(`/users/${user.id}/role`, {
        method: "PATCH",
        body: { role: nextRole },
      });
      replaceUser(data.user);
      notify(
        nextRole === "admin"
          ? `${fullName(user)} вече е администратор.`
          : `${fullName(user)} вече е осиновител.`,
      );
    } catch (err) {
      notify(err.message, "error");
    } finally {
      setBusyId(null);
    }
  }

  async function handleDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await api(`/users/${deleteTarget.id}`, { method: "DELETE" });
      setUsers((current) => current.filter((user) => user.id !== deleteTarget.id));
      notify(`Профилът на ${fullName(deleteTarget)} беше премахнат.`);
      setDeleteTarget(null);
    } catch (err) {
      notify(err.message, "error");
    } finally {
      setDeleting(false);
    }
  }

  async function handleConfirmAction() {
    if (!confirmAction) return;
    const { user, status } = confirmAction;
    setConfirmAction(null);
    await setStatus(user, status);
  }

  return (
    <div>
      <div className="card flex flex-col gap-3 p-4 sm:p-5 lg:flex-row lg:items-center lg:justify-between">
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

        <div className="relative lg:w-72">
          <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" />
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Търсете по име или имейл..."
            aria-label="Търсене на потребители"
            className="input py-2.5 pl-10"
          />
        </div>
      </div>

      <div className="mt-6 space-y-3">
        {loading ? (
          Array.from({ length: 4 }).map((_, index) => (
            <div key={index} className="card flex items-center gap-4 p-4 sm:p-5">
              <div className="skeleton h-12 w-12 shrink-0 rounded-full" />
              <div className="flex-1 space-y-2.5">
                <div className="skeleton h-5 w-44" />
                <div className="skeleton h-4 w-60" />
              </div>
              <div className="skeleton hidden h-9 w-28 sm:block" />
            </div>
          ))
        ) : error ? (
          <div className="rounded-3xl border border-rose-100 bg-rose-50 px-6 py-14 text-center">
            <AlertCircle className="mx-auto h-10 w-10 text-rose-500" />
            <h2 className="mt-3 font-display text-2xl font-semibold text-ink-900">
              Не успяхме да заредим потребителите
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
        ) : filteredUsers.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-cream-300 bg-white px-6 py-16 text-center">
            <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-cream-100 text-forest-600">
              <Search className="h-6 w-6" />
            </div>
            <h2 className="mt-4 font-display text-2xl font-semibold text-ink-900">
              Няма намерени потребители
            </h2>
            <p className="mx-auto mt-2 max-w-md text-sm text-ink-500">
              Опитайте с друга дума за търсене или преминете към друг раздел за статус.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearch("");
                setTab("all");
              }}
              className="btn btn-secondary mt-6"
            >
              Изчистете филтрите
            </button>
          </div>
        ) : (
          filteredUsers.map((user) => {
            const isSelf = user.id === currentUser.id;
            const isBusy = busyId === user.id;

            return (
              <article
                key={user.id}
                className="card flex flex-col gap-4 p-4 sm:p-5 xl:flex-row xl:items-center xl:justify-between"
              >
                <div className="flex min-w-0 items-start gap-4">
                  <span
                    className={`grid h-12 w-12 shrink-0 place-items-center rounded-full text-sm font-bold ${
                      user.role === "admin"
                        ? "bg-forest-700 text-cream-50"
                        : "bg-clay-100 text-clay-600"
                    }`}
                  >
                    {initials(user.firstName, user.lastName)}
                  </span>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="truncate font-display text-xl font-semibold leading-tight text-ink-900">
                        {fullName(user)}
                      </h2>
                      {isSelf && (
                        <span className="rounded-full bg-cream-100 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.1em] text-ink-600">
                          Вие
                        </span>
                      )}
                      <StatusBadge status={user.role} />
                      <StatusBadge status={user.status} />
                    </div>
                    <p className="mt-1 truncate text-sm text-ink-600">{user.email}</p>
                    <p className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-ink-500">
                      <span>Член от {formatDate(user.createdAt)}</span>
                      {user.city && (
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="h-3 w-3" />
                          {user.city}
                        </span>
                      )}
                      {user.phone && <span>{user.phone}</span>}
                    </p>
                  </div>
                </div>

                <div className="flex shrink-0 flex-wrap items-center gap-2 xl:justify-end">
                  {user.status === "pending" && (
                    <>
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => setStatus(user, "active")}
                        className="btn btn-primary btn-sm"
                      >
                        <UserCheck className="h-3.5 w-3.5" />
                        {isBusy ? "Изпълнява се..." : "Одобрете"}
                      </button>
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => setConfirmAction({ user, status: "rejected" })}
                        className="btn btn-sm border border-rose-200 bg-white text-rose-600 hover:bg-rose-50"
                      >
                        <UserX className="h-3.5 w-3.5" />
                        Отхвърлете
                      </button>
                    </>
                  )}

                  {user.status === "rejected" && (
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => setStatus(user, "active")}
                      className="btn btn-primary btn-sm"
                    >
                      <UserCheck className="h-3.5 w-3.5" />
                      {isBusy ? "Изпълнява се..." : "Одобрете"}
                    </button>
                  )}

                  {user.status === "active" && !isSelf && (
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => setConfirmAction({ user, status: "rejected" })}
                      className="btn btn-secondary btn-sm"
                    >
                      <UserX className="h-3.5 w-3.5" />
                      Деактивирайте
                    </button>
                  )}

                  {!isSelf && (
                    <>
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => toggleRole(user)}
                        className="btn btn-secondary btn-sm"
                        title={
                          user.role === "admin"
                            ? "Променете този потребител на осиновител"
                            : "Дайте администраторски права"
                        }
                      >
                        <ShieldCheck className="h-3.5 w-3.5" />
                        {user.role === "admin" ? "Направете осиновител" : "Направете администратор"}
                      </button>
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => setDeleteTarget(user)}
                        className="btn btn-sm border border-rose-200 bg-white text-rose-600 hover:bg-rose-50"
                        aria-label={`Изтрий ${fullName(user)}`}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        Изтрийте
                      </button>
                    </>
                  )}

                  {isSelf && (
                    <span className="inline-flex items-center gap-1.5 text-xs text-ink-500">
                      <Check className="h-3.5 w-3.5" />
                      Управлявайте собствените си данни от Профил
                    </span>
                  )}
                </div>
              </article>
            );
          })
        )}
      </div>

      <ConfirmDialog
        open={Boolean(confirmAction)}
        title={
          confirmAction
            ? confirmAction.status === "rejected" && confirmAction.user.status === "pending"
              ? `Да отхвърлим ли ${fullName(confirmAction.user)}?`
              : `Да деактивираме ли ${fullName(confirmAction.user)}?`
            : ""
        }
        message={
          confirmAction
            ? `Потребителят ${fullName(confirmAction.user)} ще бъде изведен от профила си незабавно и няма да може да влезе, докато не одобрите профила отново.`
            : ""
        }
        confirmLabel={confirmAction?.status === "rejected" && confirmAction?.user.status === "pending" ? "Отхвърлете регистрацията" : "Деактивирайте профила"}
        tone="danger"
        loading={busyId === confirmAction?.user?.id}
        onConfirm={handleConfirmAction}
        onClose={() => setConfirmAction(null)}
      />

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title={deleteTarget ? `Да изтрием ли ${fullName(deleteTarget)}?` : "Да изтрием ли потребителя?"}
        message={
          deleteTarget
            ? "Това окончателно премахва потребителския профил заедно със заявленията му за осиновяване, любимите и известията. Това не може да бъде отменено."
            : ""
        }
        confirmLabel="Изтрийте потребителя"
        tone="danger"
        loading={deleting}
        onConfirm={handleDelete}
        onClose={() => {
          if (!deleting) setDeleteTarget(null);
        }}
      />
    </div>
  );
}
