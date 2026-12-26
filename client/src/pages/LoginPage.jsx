import { useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import {
  AlertCircle,
  ArrowRight,
  Eye,
  EyeOff,
  FlaskConical,
  Loader2,
  Lock,
  Mail,
} from "lucide-react";
import AuthShell from "../components/AuthShell";
import PageLoader from "../components/PageLoader";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";

export default function LoginPage() {
  const { user, loading, config, login } = useAuth();
  const { notify } = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const from = location.state?.from;

  if (loading) return <PageLoader label="Проверка на профила..." />;
  if (user) {
    return <Navigate to={from || (user.role === "admin" ? "/admin" : "/")} replace />;
  }

  function fillDemoAccount(account) {
    setEmail(account.email);
    setPassword(account.password);
    setError("");
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setSubmitting(true);
    setError("");

    try {
      const loggedIn = await login(email.trim(), password);
      notify(`Добре дошли отново, ${loggedIn.firstName}!`);
      navigate(from || (loggedIn.role === "admin" ? "/admin" : "/"), { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AuthShell
      image="/images/pets/rocky-1.jpg"
      imageAlt="Роки, австралийска овчарка, се радва на природата"
      quote="Всяко осиновяване променя два живота — техния и вашия."
      quoteAuthor="Обещанието на PawHaven"
    >
      <div>
        <p className="eyebrow">Добре дошли отново</p>
        <h1 className="mt-2 font-display text-4xl font-semibold tracking-tight text-ink-900">
          Влезте в PawHaven
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-ink-600">
          Следете заявленията си, управлявайте любимите и помагайте на любимците да намерят дом.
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
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className="input pl-11"
              placeholder="vie@example.com"
            />
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between gap-3">
            <label htmlFor="password" className="label">
              Парола
            </label>
            <Link
              to="/forgot-password"
              className="mb-1.5 text-xs font-semibold text-forest-700 hover:underline"
            >
              Забравена парола?
            </Link>
          </div>
          <div className="relative">
            <Lock className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" />
            <input
              id="password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              required
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className="input px-11"
              placeholder="Въведете паролата си"
            />
            <button
              type="button"
              onClick={() => setShowPassword((visible) => !visible)}
              className="absolute right-2.5 top-1/2 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-full text-ink-500 transition hover:bg-cream-100 hover:text-ink-900"
              aria-label={showPassword ? "Скрий паролата" : "Покажи паролата"}
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
        </div>

        <button type="submit" disabled={submitting} className="btn btn-primary btn-lg w-full">
          {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
          {submitting ? "Влизане..." : "Вход"}
          {!submitting && <ArrowRight className="h-4 w-4" />}
        </button>
      </form>

      <p className="mt-5 text-center text-sm text-ink-600">
        Нямате профил?{" "}
        <Link to="/register" className="font-semibold text-forest-700 hover:underline">
          Създайте такъв
        </Link>
      </p>

      {config.demoMode && (
        <div className="mt-7 rounded-3xl border border-cream-200 bg-cream-50 p-4">
          <div className="flex items-start gap-2.5">
            <span className="grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-sun-100 text-amber-700">
              <FlaskConical className="h-4 w-4" />
            </span>
            <div>
              <p className="text-sm font-semibold text-ink-900">Демо режимът е включен</p>
              <p className="text-xs leading-relaxed text-ink-500">
                Изберете примерен профил, за да попълните формата. Демо данните се нулират при
                рестартиране на сървъра.
              </p>
            </div>
          </div>

          <div className="mt-3 grid gap-2">
            {config.demoAccounts.map((account) => (
              <button
                key={account.email}
                type="button"
                onClick={() => fillDemoAccount(account)}
                className="flex items-center justify-between gap-3 rounded-2xl border border-cream-200 bg-white px-3.5 py-2.5 text-left transition hover:border-forest-300 hover:bg-forest-50"
              >
                <span className="min-w-0">
                  <span className="block text-sm font-semibold text-ink-900">
                    {account.role} · {account.name}
                  </span>
                  <span className="block truncate text-xs text-ink-500">
                    {account.email} / {account.password}
                  </span>
                </span>
                <span className="shrink-0 text-xs font-semibold text-forest-700">Избери</span>
              </button>
            ))}
          </div>

          <p className="mt-3 text-xs leading-relaxed text-ink-500">
            Профил в изчакване за тестване на одобрението:{" "}
            <span className="font-medium text-ink-700">pending@example.com / pending123</span>
          </p>
        </div>
      )}
    </AuthShell>
  );
}
