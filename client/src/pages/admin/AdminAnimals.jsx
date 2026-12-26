import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import {
  AlertCircle,
  Eye,
  Heart,
  Pencil,
  Plus,
  RotateCcw,
  Search,
  Trash2,
} from "lucide-react";
import AnimalFormModal from "../../components/AnimalFormModal";
import ConfirmDialog from "../../components/ConfirmDialog";
import PetImage from "../../components/PetImage";
import StatusBadge from "../../components/StatusBadge";
import { useToast } from "../../context/ToastContext";
import { api } from "../../lib/api";
import { formatAge, formatDate, genderLabel, sizeLabel } from "../../lib/format";

const STATUS_TABS = [
  { value: "all", label: "Всички обяви" },
  { value: "Available", label: "Свободни" },
  { value: "Adopted", label: "Осиновени" },
];

export default function AdminAnimals() {
  const { notify } = useToast();
  const [searchParams, setSearchParams] = useSearchParams();

  const [animals, setAnimals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const [formOpen, setFormOpen] = useState(false);
  const [editingAnimal, setEditingAnimal] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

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

  useEffect(() => {
    if (searchParams.get("new") !== "1") return;
    setEditingAnimal(null);
    setFormOpen(true);
    const next = new URLSearchParams(searchParams);
    next.delete("new");
    setSearchParams(next, { replace: true });
  }, [searchParams, setSearchParams]);

  function openCreate() {
    setEditingAnimal(null);
    setFormOpen(true);
  }

  function openEdit(animal) {
    setEditingAnimal(animal);
    setFormOpen(true);
  }

  function closeForm() {
    setFormOpen(false);
    setEditingAnimal(null);
  }

  async function handleSave(payload) {
    if (editingAnimal) {
      const updated = await api(`/animals/${editingAnimal.id}`, {
        method: "PUT",
        body: payload,
      });
      setAnimals((current) =>
        current.map((animal) => (animal.id === updated.id ? updated : animal)),
      );
      notify(`Обявата на ${updated.name} е обновена.`);
    } else {
      const created = await api("/animals", { method: "POST", body: payload });
      setAnimals((current) => [created, ...current]);
      notify(`${created.name} е добавено към обявите.`);
    }
    closeForm();
  }

  async function handleDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await api(`/animals/${deleteTarget.id}`, { method: "DELETE" });
      setAnimals((current) => current.filter((animal) => animal.id !== deleteTarget.id));
      notify(`Обявата на ${deleteTarget.name} е изтрита.`);
      setDeleteTarget(null);
    } catch (err) {
      notify(err.message, "error");
    } finally {
      setDeleting(false);
    }
  }

  async function markAdopted(animal) {
    try {
      const updated = await api(`/animals/${animal.id}`, {
        method: "PUT",
        body: { ...animal, status: "Adopted" },
      });
      setAnimals((current) =>
        current.map((item) => (item.id === updated.id ? updated : item)),
      );
      notify(
        `${updated.name} вече е отбелязано като осиновено. Заявленията в изчакване за ${updated.name} бяха автоматично отхвърлени.`,
      );
      setReloadKey((key) => key + 1);
    } catch (err) {
      notify(err.message, "error");
    }
  }

  const query = search.trim().toLowerCase();
  const filteredAnimals = animals.filter((animal) => {
    if (statusFilter !== "all" && animal.status !== statusFilter) return false;
    if (!query) return true;
    return [animal.name, animal.species, animal.breed, animal.colors]
      .join(" ")
      .toLowerCase()
      .includes(query);
  });

  const counts = {
    all: animals.length,
    Available: animals.filter((animal) => animal.status === "Available").length,
    Adopted: animals.filter((animal) => animal.status === "Adopted").length,
  };

  return (
    <div>
      <div className="card p-4 sm:p-5">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap gap-1.5 rounded-full bg-cream-50 p-1.5">
            {STATUS_TABS.map((tab) => (
              <button
                key={tab.value}
                type="button"
                onClick={() => setStatusFilter(tab.value)}
                className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-sm font-semibold transition ${
                  statusFilter === tab.value
                    ? "bg-white text-forest-800 shadow-sm ring-1 ring-cream-200"
                    : "text-ink-600 hover:text-ink-900"
                }`}
              >
                {tab.label}
                <span className="text-xs font-medium text-ink-400">{counts[tab.value]}</span>
              </button>
            ))}
          </div>

          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            <div className="relative sm:w-72">
              <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" />
              <input
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Търсете обяви..."
                aria-label="Търсене на обяви"
                className="input py-2.5 pl-10"
              />
            </div>
            <button type="button" onClick={openCreate} className="btn btn-primary shrink-0">
              <Plus className="h-4 w-4" />
              Добавете животно
            </button>
          </div>
        </div>
      </div>

      <div className="mt-6">
        {loading ? (
          <div className="space-y-3">
            {Array.from({ length: 4 }).map((_, index) => (
              <div key={index} className="card flex items-center gap-4 p-4">
                <div className="skeleton h-20 w-24 shrink-0" />
                <div className="flex-1 space-y-2.5">
                  <div className="skeleton h-6 w-40" />
                  <div className="skeleton h-4 w-56" />
                  <div className="skeleton h-4 w-72" />
                </div>
                <div className="skeleton hidden h-9 w-28 sm:block" />
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="rounded-3xl border border-rose-100 bg-rose-50 px-6 py-14 text-center">
            <AlertCircle className="mx-auto h-10 w-10 text-rose-500" />
            <h2 className="mt-3 font-display text-2xl font-semibold text-ink-900">
              Не успяхме да заредим обявите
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
        ) : filteredAnimals.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-cream-300 bg-white px-6 py-16 text-center">
            <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-cream-100 text-forest-600">
              <Search className="h-6 w-6" />
            </div>
            <h2 className="mt-4 font-display text-2xl font-semibold text-ink-900">
              {animals.length === 0 ? "Още няма обяви" : "Няма обяви, отговарящи на търсенето"}
            </h2>
            <p className="mx-auto mt-2 max-w-md text-sm text-ink-500">
              {animals.length === 0
                ? "Добавете първото си животно, за да започнете да получавате заявления за осиновяване."
                : "Опитайте с друго име, порода или филтър за статус."}
            </p>
            {animals.length === 0 ? (
              <button type="button" onClick={openCreate} className="btn btn-primary mt-6">
                <Plus className="h-4 w-4" />
                Добавете животно
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setSearch("");
                  setStatusFilter("all");
                }}
                className="btn btn-secondary mt-6"
              >
                Изчистете филтрите
              </button>
            )}
          </div>
        ) : (
          <div className="space-y-3">
            {filteredAnimals.map((animal) => (
              <article
                key={animal.id}
                className="card flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5"
              >
                <div className="flex min-w-0 items-center gap-4">
                  <div className="h-20 w-24 shrink-0 overflow-hidden rounded-2xl bg-cream-100">
                    <PetImage
                      src={animal.imageUrl}
                      alt={animal.name}
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="font-display text-2xl font-semibold leading-tight text-ink-900">
                        {animal.name}
                      </h2>
                      <StatusBadge status={animal.status} />
                    </div>
                    <p className="mt-1 truncate text-sm text-ink-600">
                      {animal.species} · {animal.breed} · {genderLabel(animal.gender)} ·{" "}
                      {formatAge(animal.age)} · {sizeLabel(animal.size)}
                    </p>
                    <p className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-ink-500">
                      <span className="inline-flex items-center gap-1.5">
                        <Eye className="h-3.5 w-3.5" />
                        {animal.views} {animal.views === 1 ? "преглеждане" : "преглеждания"}
                      </span>
                      <span>Публикувано на {formatDate(animal.publishedAt)}</span>
                      <span>{animal.colors}</span>
                    </p>
                  </div>
                </div>

                <div className="flex shrink-0 flex-wrap items-center gap-2 sm:justify-end">
                  {animal.status === "Available" && (
                    <button
                      type="button"
                      onClick={() => markAdopted(animal)}
                      className="btn btn-secondary btn-sm"
                      title="Отбележете това животно като осиновено"
                    >
                      <Heart className="h-3.5 w-3.5" />
                      Отбележете като осиновено
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => openEdit(animal)}
                    className="btn btn-secondary btn-sm"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                    Редактирайте
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(animal)}
                    className="btn btn-sm border border-rose-200 bg-white text-rose-600 hover:bg-rose-50"
                    aria-label={`Изтрий ${animal.name}`}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Изтрийте
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>

      <AnimalFormModal
        open={formOpen}
        animal={editingAnimal}
        onClose={closeForm}
        onSubmit={handleSave}
      />

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title={deleteTarget ? `Да изтрием ли ${deleteTarget.name}?` : "Да изтрием ли обявата?"}
        message={
          deleteTarget
            ? `Това окончателно премахва обявата на ${deleteTarget.name} заедно с всички свързани заявления за осиновяване и любими. Това не може да бъде отменено.`
            : ""
        }
        confirmLabel="Изтрийте обявата"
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
