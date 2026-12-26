import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { AlertCircle, ArrowRight, Loader2, Lock } from "lucide-react";
import AuthShell from "../components/AuthShell";
import { useToast } from "../context/ToastContext";
import { api } from "../lib/api";

export default function ResetPasswordPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { notify } = useToast();

  const token = searchParams.get("token") || "";
  const accessToken = new URLSearchParams(window.location.hash.replace(/^#/, "")).get("access_token") || "";
  const hasToken = Boolean(token || accessToken);

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");

    if (password.length < 6) {
      setError("Паролата трябва да е поне 6 знака.");
      return;
    }
    if (password !== confirmPassword) {
      setError("Паролите не съвпадат.");
      return;
    }

    setSubmitting(true);
    try {
      await api("/auth/reset-password", {
        method: "POST",
        body: { token, accessToken, password },
      });
      notify("Паролата е обновена. Вече можете да влезете.");
      navigate("/login", { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AuthShell
      image="/images/pets/kiwi-1.jpg"
      imageAlt="Киви, зеленоушка папагал"
      quote="Вторият шанс стои добре на всеки."
      quoteAuthor="Обещанието на PawHaven"
    >
      {!hasToken ? (
        <div>
          <div className="grid h-16 w-16 place-items-center rounded-3xl bg-rose-50 text-rose-600">
            <AlertCircle className="h-7 w-7" />
          </div>
          <h1 className="mt-5 font-display text-4xl font-semibold tracking-tight text-ink-900">
            Липсва връзка за възстановяване
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-ink-600">
            Тази връзка за възстановяване на паролата е невалидна или е изтекла. Поискайте нова
            връзка и опитайте отново.
          </p>
          <Link to="/forgot-password" className="btn btn-primary mt-6 w-full">
            Поискайте нова връзка
            <ArrowRight className="h-4 w-4" />
          </Link>
          <Link to="/login" className="btn btn-ghost mt-2 w-full">
            Обратно към входа
          </Link>
        </div>
      ) : (
        <>
          <div>
            <p className="eyebrow">Почти готово</p>
            <h1 className="mt-2 font-display text-4xl font-semibold tracking-tight text-ink-900">
              Изберете нова парола
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-ink-600">
              Направете я поне 6 знака. Ще я използвате при следващото си влизане.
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

            <div>
              <label htmlFor="password" className="label">
                Нова парола
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" />
                <input
                  id="password"
                  type="password"
                  autoComplete="new-password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  className="input pl-11"
                  placeholder="Поне 6 знака"
                />
              </div>
            </div>

            <div>
              <label htmlFor="confirmPassword" className="label">
                Потвърдете новата парола
              </label>
              <input
                id="confirmPassword"
                type="password"
                autoComplete="new-password"
                required
                minLength={6}
                value={confirmPassword}
                onChange={(event) => setConfirmPassword(event.target.value)}
                className="input"
                placeholder="Повторете новата парола"
              />
            </div>

            <button type="submit" disabled={submitting} className="btn btn-primary btn-lg w-full">
              {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
              {submitting ? "Обновяване на паролата..." : "Обновете паролата"}
              {!submitting && <ArrowRight className="h-4 w-4" />}
            </button>
          </form>
        </>
      )}
    </AuthShell>
  );
}
