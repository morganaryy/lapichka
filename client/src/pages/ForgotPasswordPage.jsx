import { useState } from "react";
import { Link } from "react-router-dom";
import { AlertCircle, ArrowLeft, ArrowRight, Loader2, Mail, MailCheck } from "lucide-react";
import AuthShell from "../components/AuthShell";
import { api } from "../lib/api";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState(null);

  async function handleSubmit(event) {
    event.preventDefault();
    setSubmitting(true);
    setError("");

    try {
      const data = await api("/auth/forgot-password", {
        method: "POST",
        body: { email: email.trim() },
      });
      setResult(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AuthShell
      image="/images/pets/nala-1.jpg"
      imageAlt="Нала, кафява тигрова котка"
      quote="Понякога най-малката лапичка оставя най-голяма следа."
      quoteAuthor="Обещанието на PawHaven"
    >
      {result ? (
        <div>
          <div className="grid h-16 w-16 place-items-center rounded-3xl bg-forest-100 text-forest-700">
            <MailCheck className="h-7 w-7" />
          </div>
          <p className="eyebrow mt-5">Проверете пощата си</p>
          <h1 className="mt-2 font-display text-4xl font-semibold tracking-tight text-ink-900">
            Възстановяване на паролата
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-ink-600">{result.message}</p>

          {result.resetUrl && (
            <div className="mt-5 rounded-2xl border border-forest-200 bg-forest-50 p-4">
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-forest-700">
                Вашата връзка за възстановяване
              </p>
              <p className="mt-1.5 text-xs leading-relaxed text-ink-600">
                В тази MVP версия връзката за възстановяване се показва тук, вместо да бъде
                изпратена по имейл. Отворете я скоро — връзките изтичат.
              </p>
              <a href={result.resetUrl} className="btn btn-primary mt-3 w-full">
                Отворете връзката
                <ArrowRight className="h-4 w-4" />
              </a>
            </div>
          )}

          <div className="mt-6 flex flex-col gap-2">
            <Link to="/login" className="btn btn-secondary w-full">
              <ArrowLeft className="h-4 w-4" />
              Обратно към входа
            </Link>
            <button
              type="button"
              onClick={() => setResult(null)}
              className="btn btn-ghost w-full"
            >
              Използвайте друг имейл
            </button>
          </div>
        </div>
      ) : (
        <>
          <div>
            <p className="eyebrow">Помощ за профила</p>
            <h1 className="mt-2 font-display text-4xl font-semibold tracking-tight text-ink-900">
              Забравихте паролата си?
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-ink-600">
              Въведете имейл адреса, свързан с профила ви, и ще създадем защитена връзка за избор
              на нова парола.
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

            <button type="submit" disabled={submitting} className="btn btn-primary btn-lg w-full">
              {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
              {submitting ? "Създаване на връзка..." : "Изпратете връзка за възстановяване"}
              {!submitting && <ArrowRight className="h-4 w-4" />}
            </button>
          </form>

          <Link
            to="/login"
            className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-forest-700 hover:underline"
          >
            <ArrowLeft className="h-4 w-4" />
            Обратно към входа
          </Link>
        </>
      )}
    </AuthShell>
  );
}
