import { useState } from "react";
import { Link, Navigate } from "react-router-dom";
import {
  AlertCircle,
  ArrowRight,
  Loader2,
  Lock,
  Mail,
  MailCheck,
  User,
} from "lucide-react";
import AuthShell from "../components/AuthShell";
import PageLoader from "../components/PageLoader";
import { useAuth } from "../context/AuthContext";
import { api } from "../lib/api";

export default function RegisterPage() {
  const { user, loading, config } = useAuth();

  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    email: "",
    password: "",
    confirmPassword: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  if (loading) return <PageLoader label="Проверка на профила..." />;
  if (user) return <Navigate to={user.role === "admin" ? "/admin" : "/"} replace />;

  function updateField(field, value) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");

    if (form.password.length < 6) {
      setError("Паролата трябва да е поне 6 знака.");
      return;
    }
    if (form.password !== form.confirmPassword) {
      setError("Паролите не съвпадат.");
      return;
    }

    setSubmitting(true);
    try {
      const data = await api("/auth/register", {
        method: "POST",
        body: {
          firstName: form.firstName.trim(),
          lastName: form.lastName.trim(),
          email: form.email.trim(),
          password: form.password,
        },
      });
      setSuccessMessage(data.message);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AuthShell
      image="/images/pets/daisy-1.jpg"
      imageAlt="Дейзи, заек порода Холандски лоп"
      quote="Домът е истински дом, когато в него има любимец."
      quoteAuthor="Общността на PawHaven"
    >
      {successMessage ? (
        <div className="py-4 text-center">
          <div className="mx-auto grid h-16 w-16 place-items-center rounded-3xl bg-forest-100 text-forest-700">
            <MailCheck className="h-7 w-7" />
          </div>
          <p className="eyebrow mt-5">Регистрацията е получена</p>
          <h1 className="mt-2 font-display text-4xl font-semibold tracking-tight text-ink-900">
            Вие сте в списъка!
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-ink-600">{successMessage}</p>

          <div className="mt-5 rounded-2xl bg-sun-100 px-4 py-3 text-left text-sm leading-relaxed text-amber-900">
            <strong className="font-semibold">Какво следва?</strong> Администратор преглежда новите
            регистрации, преди да можете да влезете и да подавате заявления за осиновяване.
          </div>

          {config.demoMode && (
            <p className="mt-4 text-xs leading-relaxed text-ink-500">
              Съвет за демо режим: влезте с администраторския профил и одобрете новия си профил
              от Администрация → Потребители.
            </p>
          )}

          <div className="mt-6 flex flex-col gap-2">
            <Link to="/login" className="btn btn-primary w-full">
              Към входа
            </Link>
            <Link to="/" className="btn btn-ghost w-full">
              Разгледайте любимците като гост
            </Link>
          </div>
        </div>
      ) : (
        <>
          <div>
            <p className="eyebrow">Присъединете се към PawHaven</p>
            <h1 className="mt-2 font-display text-4xl font-semibold tracking-tight text-ink-900">
              Създайте своя профил
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-ink-600">
              Запазвайте любими любимци, подавайте заявления за осиновяване и следете всяка стъпка
              от процеса.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="mt-7 space-y-4">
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
                <div className="relative">
                  <User className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" />
                  <input
                    id="firstName"
                    type="text"
                    autoComplete="given-name"
                    required
                    value={form.firstName}
                    onChange={(event) => updateField("firstName", event.target.value)}
                    className="input pl-11"
                    placeholder="Алекс"
                  />
                </div>
              </div>
              <div>
                <label htmlFor="lastName" className="label">
                  Фамилия
                </label>
                <input
                  id="lastName"
                  type="text"
                  autoComplete="family-name"
                  required
                  value={form.lastName}
                  onChange={(event) => updateField("lastName", event.target.value)}
                  className="input"
                  placeholder="Морган"
                />
              </div>
            </div>

            <div>
              <label htmlFor="email" className="label">
                Имейл адрес
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" />
                <input
                  id="email"
                  type="email"
                  autoComplete="email"
                  required
                  value={form.email}
                  onChange={(event) => updateField("email", event.target.value)}
                  className="input pl-11"
                  placeholder="vie@example.com"
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="password" className="label">
                  Парола
                </label>
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" />
                  <input
                    id="password"
                    type="password"
                    autoComplete="new-password"
                    required
                    minLength={6}
                    value={form.password}
                    onChange={(event) => updateField("password", event.target.value)}
                    className="input pl-11"
                    placeholder="Поне 6 знака"
                  />
                </div>
              </div>
              <div>
                <label htmlFor="confirmPassword" className="label">
                  Потвърдете паролата
                </label>
                <input
                  id="confirmPassword"
                  type="password"
                  autoComplete="new-password"
                  required
                  minLength={6}
                  value={form.confirmPassword}
                  onChange={(event) => updateField("confirmPassword", event.target.value)}
                  className="input"
                  placeholder="Повторете паролата си"
                />
              </div>
            </div>

            <button type="submit" disabled={submitting} className="btn btn-primary btn-lg w-full">
              {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
              {submitting ? "Създаване на профил..." : "Създайте профил"}
              {!submitting && <ArrowRight className="h-4 w-4" />}
            </button>
          </form>

          <p className="mt-5 text-center text-sm text-ink-600">
            Вече имате профил?{" "}
            <Link to="/login" className="font-semibold text-forest-700 hover:underline">
              Вход
            </Link>
          </p>
        </>
      )}
    </AuthShell>
  );
}
