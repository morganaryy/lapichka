import { useEffect, useState } from "react";
import { AlertCircle, Check, Loader2, Mail, MapPin, Phone, User } from "lucide-react";
import StatusBadge from "../components/StatusBadge";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { api } from "../lib/api";
import { formatDate, fullName, initials } from "../lib/format";

export default function ProfilePage() {
  const { user, updateUser } = useAuth();
  const { notify } = useToast();

  const [form, setForm] = useState({
    firstName: user.firstName || "",
    lastName: user.lastName || "",
    phone: user.phone || "",
    city: user.city || "",
    bio: user.bio || "",
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    setForm({
      firstName: user.firstName || "",
      lastName: user.lastName || "",
      phone: user.phone || "",
      city: user.city || "",
      bio: user.bio || "",
    });
  }, [user]);

  function updateField(field, value) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setSaving(true);
    setError("");

    try {
      const data = await api("/profile", {
        method: "PUT",
        body: {
          firstName: form.firstName.trim(),
          lastName: form.lastName.trim(),
          phone: form.phone.trim(),
          city: form.city.trim(),
          bio: form.bio.trim(),
        },
      });
      updateUser(data.user);
      notify("Профилът е обновен.");
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="container-page py-10 lg:py-14">
      <div>
        <p className="eyebrow">Вашият профил</p>
        <h1 className="mt-2 font-display text-4xl font-semibold tracking-tight text-ink-900 sm:text-5xl">
          Настройки на профила
        </h1>
        <p className="mt-3 max-w-2xl text-ink-600">
          Поддържайте данните си за контакт актуални, за да може приютът да се свърже с вас относно
          заявления за осиновяване.
        </p>
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-[320px_1fr]">
        <aside className="card h-fit p-6 text-center">
          <div className="mx-auto grid h-20 w-20 place-items-center rounded-full bg-forest-600 font-display text-2xl font-semibold text-cream-50">
            {initials(user.firstName, user.lastName)}
          </div>
          <h2 className="mt-4 font-display text-2xl font-semibold text-ink-900">
            {fullName(user)}
          </h2>
          <p className="mt-1 break-all text-sm text-ink-500">{user.email}</p>
          <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
            <StatusBadge status={user.role} />
            <StatusBadge status={user.status} />
          </div>

          <div className="mt-6 space-y-3 border-t border-cream-100 pt-5 text-left text-sm text-ink-600">
            <p className="flex items-center gap-2.5">
              <Mail className="h-4 w-4 shrink-0 text-forest-500" />
              <span className="break-all">{user.email}</span>
            </p>
            <p className="flex items-center gap-2.5">
              <Phone className="h-4 w-4 shrink-0 text-forest-500" />
              <span>{user.phone || "Още няма добавен телефон"}</span>
            </p>
            <p className="flex items-center gap-2.5">
              <MapPin className="h-4 w-4 shrink-0 text-forest-500" />
              <span>{user.city || "Още няма добавен град"}</span>
            </p>
          </div>

          <div className="mt-5 rounded-2xl bg-cream-50 px-4 py-3 text-left">
            <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-ink-500">
              Член от
            </p>
            <p className="mt-1 text-sm font-semibold text-ink-900">{formatDate(user.createdAt)}</p>
          </div>

          <p className="mt-4 text-xs leading-relaxed text-ink-500">
            {user.role === "admin"
              ? "Администраторските профили управляват обяви, заявления, потребители и отчети."
              : "Профилите на осиновители могат да запазват любими, да подават заявления и да следят статуса им."}
          </p>
        </aside>

        <section className="card p-6 sm:p-8">
          <div className="flex items-center gap-3">
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-forest-50 text-forest-700">
              <User className="h-5 w-5" />
            </span>
            <div>
              <h2 className="font-display text-2xl font-semibold text-ink-900">Лични данни</h2>
              <p className="text-sm text-ink-500">
                Тази информация помага на приютите да се запознаят с вас.
              </p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="mt-6 space-y-5">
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
                <label htmlFor="firstName" className="label">
                  Име
                </label>
                <input
                  id="firstName"
                  type="text"
                  required
                  maxLength={60}
                  value={form.firstName}
                  onChange={(event) => updateField("firstName", event.target.value)}
                  className="input"
                />
              </div>
              <div>
                <label htmlFor="lastName" className="label">
                  Фамилия
                </label>
                <input
                  id="lastName"
                  type="text"
                  required
                  maxLength={60}
                  value={form.lastName}
                  onChange={(event) => updateField("lastName", event.target.value)}
                  className="input"
                />
              </div>
            </div>

            <div>
              <label htmlFor="email" className="label">
                Имейл адрес
              </label>
              <input id="email" type="email" value={user.email} disabled className="input" />
              <p className="mt-1.5 text-xs text-ink-500">
                Имейлът ви се използва за вход и не може да бъде променян тук.
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="phone" className="label">
                  Телефон <span className="font-normal text-ink-500">(по избор)</span>
                </label>
                <input
                  id="phone"
                  type="tel"
                  maxLength={40}
                  value={form.phone}
                  onChange={(event) => updateField("phone", event.target.value)}
                  className="input"
                  placeholder="0888 123 456"
                />
              </div>
              <div>
                <label htmlFor="city" className="label">
                  Град <span className="font-normal text-ink-500">(по избор)</span>
                </label>
                <input
                  id="city"
                  type="text"
                  maxLength={80}
                  value={form.city}
                  onChange={(event) => updateField("city", event.target.value)}
                  className="input"
                  placeholder="София"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between gap-3">
                <label htmlFor="bio" className="label">
                  За вас <span className="font-normal text-ink-500">(по избор)</span>
                </label>
                <span className="mb-1.5 text-xs text-ink-400">{form.bio.length}/500</span>
              </div>
              <textarea
                id="bio"
                rows={4}
                maxLength={500}
                value={form.bio}
                onChange={(event) => updateField("bio", event.target.value)}
                className="input resize-y"
                placeholder="Разкажете на приютите малко за себе си, домакинството си и опита си с животни."
              />
            </div>

            <div className="flex justify-end border-t border-cream-100 pt-5">
              <button type="submit" disabled={saving} className="btn btn-primary">
                {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />}
                {saving ? "Запазване..." : "Запазете промените"}
              </button>
            </div>
          </form>
        </section>
      </div>
    </div>
  );
}
