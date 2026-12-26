import { useEffect, useState } from "react";
import { AlertCircle, Check, Loader2, Plus } from "lucide-react";
import Modal from "./Modal";
import PetImage from "./PetImage";

const EMPTY_FORM = {
  name: "",
  species: "",
  breed: "",
  gender: "Female",
  age: 1,
  size: "Medium",
  colors: "",
  description: "",
  status: "Available",
  imageUrl: "",
  galleryText: "",
};

const SPECIES_OPTIONS = ["Куче", "Котка", "Заек", "Птица", "Хамстер", "Морско свинче"];

export default function AnimalFormModal({ open, animal, onClose, onSubmit }) {
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!open) return;

    if (animal) {
      setForm({
        name: animal.name || "",
        species: animal.species || "",
        breed: animal.breed || "",
        gender: animal.gender || "Female",
        age: animal.age ?? 1,
        size: animal.size || "Medium",
        colors: animal.colors || "",
        description: animal.description || "",
        status: animal.status || "Available",
        imageUrl: animal.imageUrl || "",
        galleryText: (animal.gallery || []).join("\n"),
      });
    } else {
      setForm(EMPTY_FORM);
    }
    setError("");
  }, [open, animal]);

  function updateField(field, value) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  const previewUrl =
    form.imageUrl.trim() ||
    form.galleryText
      .split(/\r?\n/)
      .map((line) => line.trim())
      .find(Boolean) ||
    "";

  async function handleSubmit(event) {
    event.preventDefault();
    setSaving(true);
    setError("");

    const payload = {
      name: form.name.trim(),
      species: form.species.trim(),
      breed: form.breed.trim(),
      gender: form.gender,
      age: Number(form.age),
      size: form.size,
      colors: form.colors.trim(),
      description: form.description.trim(),
      status: form.status,
      imageUrl: form.imageUrl.trim(),
      gallery: form.galleryText
        .split(/\r?\n/)
        .map((line) => line.trim())
        .filter(Boolean),
    };

    try {
      await onSubmit(payload);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <Modal
      open={open}
      onClose={saving ? () => {} : onClose}
      title={animal ? `Редакция на ${animal.name}` : "Добавете ново животно"}
      description={
        animal ? "Обновете данните на обявата по-долу." : "Попълнете данните за новата обява."
      }
      size="max-w-3xl"
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        {error && (
          <div
            role="alert"
            className="flex items-start gap-2 rounded-2xl bg-rose-50 px-4 py-3 text-sm text-rose-700"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="animal-name" className="label">
              Име
            </label>
            <input
              id="animal-name"
              type="text"
              required
              maxLength={80}
              value={form.name}
              onChange={(event) => updateField("name", event.target.value)}
              className="input"
              placeholder="напр. Бела"
            />
          </div>

          <div>
            <label htmlFor="animal-species" className="label">
              Вид
            </label>
            <input
              id="animal-species"
              type="text"
              list="species-options"
              required
              maxLength={50}
              value={form.species}
              onChange={(event) => updateField("species", event.target.value)}
              className="input"
              placeholder="напр. Куче"
            />
            <datalist id="species-options">
              {SPECIES_OPTIONS.map((species) => (
                <option key={species} value={species} />
              ))}
            </datalist>
          </div>

          <div>
            <label htmlFor="animal-breed" className="label">
              Порода
            </label>
            <input
              id="animal-breed"
              type="text"
              required
              maxLength={80}
              value={form.breed}
              onChange={(event) => updateField("breed", event.target.value)}
              className="input"
              placeholder="напр. Златист ретрийвър"
            />
          </div>

          <div>
            <label htmlFor="animal-colors" className="label">
              Цветове
            </label>
            <input
              id="animal-colors"
              type="text"
              required
              maxLength={80}
              value={form.colors}
              onChange={(event) => updateField("colors", event.target.value)}
              className="input"
              placeholder="напр. Златист"
            />
          </div>

          <div>
            <label htmlFor="animal-gender" className="label">
              Пол
            </label>
            <select
              id="animal-gender"
              value={form.gender}
              onChange={(event) => updateField("gender", event.target.value)}
              className="input select"
            >
              <option value="Female">Женски</option>
              <option value="Male">Мъжки</option>
            </select>
          </div>

          <div>
            <label htmlFor="animal-age" className="label">
              Възраст (години)
            </label>
            <input
              id="animal-age"
              type="number"
              required
              min={0}
              max={40}
              step={1}
              value={form.age}
              onChange={(event) => updateField("age", event.target.value)}
              className="input"
            />
          </div>

          <div>
            <label htmlFor="animal-size" className="label">
              Размер
            </label>
            <select
              id="animal-size"
              value={form.size}
              onChange={(event) => updateField("size", event.target.value)}
              className="input select"
            >
              <option value="Small">Малък</option>
              <option value="Medium">Среден</option>
              <option value="Large">Голям</option>
            </select>
          </div>

          <div>
            <label htmlFor="animal-status" className="label">
              Статус на осиновяване
            </label>
            <select
              id="animal-status"
              value={form.status}
              onChange={(event) => updateField("status", event.target.value)}
              className="input select"
            >
              <option value="Available">Свободно</option>
              <option value="Adopted">Осиновено</option>
            </select>
          </div>
        </div>

        <div>
          <label htmlFor="animal-description" className="label">
            Описание
          </label>
          <textarea
            id="animal-description"
            rows={4}
            required
            maxLength={2000}
            value={form.description}
            onChange={(event) => updateField("description", event.target.value)}
            className="input resize-y"
            placeholder="Споделете за характера, любимите занимания и какъв дом би му подхождал."
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-[1fr_13rem]">
          <div className="space-y-4">
            <div>
              <label htmlFor="animal-image" className="label">
                URL на основната снимка
              </label>
              <input
                id="animal-image"
                type="text"
                maxLength={1000}
                value={form.imageUrl}
                onChange={(event) => updateField("imageUrl", event.target.value)}
                className="input"
                placeholder="/images/pets/bella-1.jpg или https://..."
              />
            </div>
            <div>
              <label htmlFor="animal-gallery" className="label">
                URL адреси на снимките в галерията <span className="font-normal text-ink-500">(по избор)</span>
              </label>
              <textarea
                id="animal-gallery"
                rows={3}
                value={form.galleryText}
                onChange={(event) => updateField("galleryText", event.target.value)}
                className="input resize-y text-xs"
                placeholder={"Един URL на ред\nhttps://..."}
              />
              <p className="mt-1.5 text-xs text-ink-500">
                По един URL на ред. Ако основната снимка е празна, се използва първата от
                галерията.
              </p>
            </div>
          </div>

          <div>
            <p className="label">Преглед на снимката</p>
            <div className="aspect-[4/3] overflow-hidden rounded-2xl border border-cream-200 bg-cream-100">
              <PetImage
                key={previewUrl}
                src={previewUrl}
                alt="Преглед на обявата"
                className="h-full w-full object-cover"
              />
            </div>
          </div>
        </div>

        <div className="flex flex-col-reverse gap-2 border-t border-cream-100 pt-5 sm:flex-row sm:justify-end">
          <button type="button" onClick={onClose} disabled={saving} className="btn btn-secondary">
            Отказ
          </button>
          <button type="submit" disabled={saving} className="btn btn-primary">
            {saving ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : animal ? (
              <Check className="h-4 w-4" />
            ) : (
              <Plus className="h-4 w-4" />
            )}
            {saving ? "Запазване..." : animal ? "Запазете промените" : "Добавете животно"}
          </button>
        </div>
      </form>
    </Modal>
  );
}
