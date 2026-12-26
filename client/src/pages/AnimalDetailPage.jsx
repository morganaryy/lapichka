import { useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import {
  AlertCircle,
  ArrowLeft,
  CalendarDays,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Eye,
  Heart,
  HeartHandshake,
  Loader2,
  PawPrint,
  Send,
  ShieldCheck,
} from "lucide-react";
import PetImage from "../components/PetImage";
import StatusBadge from "../components/StatusBadge";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { useFavorites } from "../hooks/useFavorites";
import { api } from "../lib/api";
import { formatAge, formatDate, genderLabel, sizeLabel } from "../lib/format";

const EMPTY_FORM = { housing: "", experience: "", comment: "" };

export default function AnimalDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();
  const { notify } = useToast();
  const { favoriteIds, toggleFavorite } = useFavorites();

  const [animal, setAnimal] = useState(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);
  const [activeImage, setActiveImage] = useState(0);
  const [myRequests, setMyRequests] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const countedView = useRef(null);
  const formRef = useRef(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");
    setNotFound(false);
    setAnimal(null);
    setActiveImage(0);
    setShowForm(false);
    setFormError("");

    api(`/animals/${id}`)
      .then((data) => {
        if (active) setAnimal(data);
      })
      .catch((err) => {
        if (!active) return;
        if (err.status === 404) setNotFound(true);
        else setError(err.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [id, reloadKey]);

  useEffect(() => {
    if (countedView.current === id) return;
    countedView.current = id;

    api(`/animals/${id}/view`, { method: "POST" })
      .then((data) => {
        setAnimal((current) =>
          current && String(current.id) === String(id) ? { ...current, views: data.views } : current,
        );
      })
      .catch(() => {});
  }, [id]);

  useEffect(() => {
    if (user?.role !== "user") {
      setMyRequests([]);
      return undefined;
    }

    let active = true;
    api("/requests/mine")
      .then((data) => {
        if (active) {
          setMyRequests(data.filter((request) => String(request.animalId) === String(id)));
        }
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, [id, user?.id, user?.role]);

  useEffect(() => {
    if (showForm) {
      formRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  }, [showForm]);

  async function handleSubmit(event) {
    event.preventDefault();
    setSubmitting(true);
    setFormError("");

    try {
      const created = await api("/requests", {
        method: "POST",
        body: { animalId: animal.id, ...form },
      });
      setMyRequests((current) => [created, ...current]);
      setShowForm(false);
      setForm(EMPTY_FORM);
      notify(`Изпратено е заявление за осиновяване на ${animal.name}. Приютът е уведомен.`);
    } catch (err) {
      setFormError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  function handleToggleFavorite(target) {
    if (!user) {
      notify("Влезте в профила си, за да запазвате любими животни.", "info");
      navigate("/login", { state: { from: `${location.pathname}${location.search}` } });
      return;
    }
    toggleFavorite(target);
  }

  function goToLogin() {
    navigate("/login", { state: { from: `${location.pathname}${location.search}` } });
  }

  if (loading) {
    return (
      <div className="container-page py-8 lg:py-12">
        <div className="skeleton h-5 w-32" />
        <div className="mt-8 grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <div className="skeleton aspect-[4/3] rounded-[2rem]" />
            <div className="mt-4 flex gap-3">
              <div className="skeleton h-20 w-24 rounded-2xl" />
              <div className="skeleton h-20 w-24 rounded-2xl" />
              <div className="skeleton h-20 w-24 rounded-2xl" />
            </div>
          </div>
          <div className="space-y-5 lg:col-span-5">
            <div className="skeleton h-4 w-32" />
            <div className="skeleton h-12 w-2/3" />
            <div className="skeleton h-5 w-1/2" />
            <div className="grid grid-cols-2 gap-3">
              <div className="skeleton h-20" />
              <div className="skeleton h-20" />
              <div className="skeleton h-20" />
              <div className="skeleton h-20" />
            </div>
            <div className="skeleton h-32" />
            <div className="skeleton h-48 rounded-[2rem]" />
          </div>
        </div>
      </div>
    );
  }

  if (notFound) {
    return (
      <div className="container-page py-16">
        <div className="mx-auto max-w-lg rounded-[2rem] border border-cream-200 bg-white px-6 py-14 text-center shadow-[var(--shadow-card)]">
          <div className="mx-auto grid h-16 w-16 place-items-center rounded-3xl bg-cream-100 text-forest-600">
            <PawPrint className="h-7 w-7" />
          </div>
          <h1 className="mt-5 font-display text-3xl font-semibold text-ink-900">
            Не намерихме този любимец
          </h1>
          <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-ink-600">
            Обявата може да е премахната или любимецът вече е осиновен. Има още много други
            приятели, които чакат да се запознаете.
          </p>
          <Link to="/" className="btn btn-primary mt-6">
            Разгледайте всички любимци
          </Link>
        </div>
      </div>
    );
  }

  if (error || !animal) {
    return (
      <div className="container-page py-16">
        <div className="mx-auto max-w-lg rounded-[2rem] border border-rose-100 bg-rose-50 px-6 py-14 text-center">
          <AlertCircle className="mx-auto h-10 w-10 text-rose-500" />
          <h1 className="mt-3 font-display text-3xl font-semibold text-ink-900">
            Нещо се обърка
          </h1>
          <p className="mx-auto mt-2 max-w-sm text-sm text-ink-600">
            {error || "Не успяхме да заредим тази обява."}
          </p>
          <button
            type="button"
            className="btn btn-primary mt-6"
            onClick={() => setReloadKey((key) => key + 1)}
          >
            Опитайте отново
          </button>
        </div>
      </div>
    );
  }

  const images = [animal.imageUrl, ...(animal.gallery || [])].filter(
    (url, index, list) => url && list.indexOf(url) === index,
  );
  const activeSrc = images[activeImage] || animal.imageUrl;
  const myRequest =
    myRequests.find((request) => ["Pending", "Approved"].includes(request.status)) ||
    myRequests[0] ||
    null;
  const isFavorite = favoriteIds.has(animal.id);

  function showPreviousImage() {
    setActiveImage((index) => (index - 1 + images.length) % images.length);
  }

  function showNextImage() {
    setActiveImage((index) => (index + 1) % images.length);
  }

  const favoriteButton =
    user?.role === "user" ? (
      <button
        type="button"
        onClick={() => handleToggleFavorite(animal)}
        className={`btn w-full ${
          isFavorite
            ? "border border-clay-200 bg-clay-50 text-clay-600 hover:bg-clay-100"
            : "btn-secondary"
        }`}
      >
        <Heart className={`h-4 w-4 ${isFavorite ? "fill-current" : ""}`} />
        {isFavorite ? "Добавено в любими" : "Добави в любими"}
      </button>
    ) : null;

  const facts = [
    { label: "Възраст", value: formatAge(animal.age) },
    { label: "Пол", value: genderLabel(animal.gender) },
    { label: "Размер", value: sizeLabel(animal.size) },
    { label: "Цвят", value: animal.colors },
    { label: "Вид", value: animal.species },
    { label: "Порода", value: animal.breed },
  ];

  return (
    <div className="container-page py-8 lg:py-12">
      <nav className="flex items-center gap-2 text-sm text-ink-500" aria-label="Навигационна пътека">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 font-medium transition hover:text-forest-700"
        >
          <ArrowLeft className="h-4 w-4" />
          Всички любимци
        </Link>
        <span aria-hidden="true">/</span>
        <span className="truncate font-medium text-ink-700">{animal.name}</span>
      </nav>

      <div className="mt-7 grid gap-10 lg:grid-cols-12 lg:gap-12">
        <div className="lg:col-span-7">
          <div className="relative aspect-[4/3] overflow-hidden rounded-[2rem] border border-cream-200 bg-cream-100 shadow-[var(--shadow-card)]">
            <PetImage
              key={activeSrc}
              src={activeSrc}
              alt={`${animal.name}, ${animal.breed}`}
              className="h-full w-full object-cover"
              loading="eager"
            />
            <div className="absolute left-4 top-4">
              <StatusBadge status={animal.status} className="shadow-sm" />
            </div>

            {images.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={showPreviousImage}
                  className="absolute left-3 top-1/2 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-full bg-white/90 text-ink-900 shadow-md transition hover:bg-white"
                  aria-label="Предишна снимка"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>
                <button
                  type="button"
                  onClick={showNextImage}
                  className="absolute right-3 top-1/2 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-full bg-white/90 text-ink-900 shadow-md transition hover:bg-white"
                  aria-label="Следваща снимка"
                >
                  <ChevronRight className="h-5 w-5" />
                </button>
                <span className="absolute bottom-4 right-4 rounded-full bg-ink-900/70 px-3 py-1 text-xs font-medium text-white backdrop-blur">
                  {activeImage + 1} / {images.length}
                </span>
              </>
            )}
          </div>

          {images.length > 1 && (
            <div className="mt-4 flex gap-3 overflow-x-auto pb-1">
              {images.map((src, index) => (
                <button
                  key={src}
                  type="button"
                  onClick={() => setActiveImage(index)}
                  aria-label={`Покажи снимка ${index + 1} от ${images.length}`}
                  aria-current={index === activeImage}
                  className={`relative h-20 w-24 shrink-0 overflow-hidden rounded-2xl border-2 transition ${
                    index === activeImage
                      ? "border-forest-600 ring-2 ring-forest-100"
                      : "border-transparent opacity-70 hover:opacity-100"
                  }`}
                >
                  <PetImage
                    src={src}
                    alt={`${animal.name} снимка ${index + 1}`}
                    className="h-full w-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="lg:col-span-5">
          <p className="eyebrow">
            {animal.species} · {animal.breed}
          </p>
          <h1 className="mt-2 font-display text-4xl font-semibold tracking-tight text-ink-900 sm:text-5xl">
            {animal.name}
          </h1>
          <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-ink-500">
            <span className="inline-flex items-center gap-1.5">
              <Eye className="h-4 w-4" />
              {animal.views} преглеждания (PLACEHOLDER)
            </span>
            <span className="inline-flex items-center gap-1.5">
              <CalendarDays className="h-4 w-4" />
              Публикувано на {formatDate(animal.publishedAt)}
            </span>
          </div>

          <dl className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-2 xl:grid-cols-3">
            {facts.map((fact) => (
              <div key={fact.label} className="rounded-2xl bg-white px-4 py-3 ring-1 ring-cream-200">
                <dt className="text-[10px] font-semibold uppercase tracking-[0.14em] text-ink-500">
                  {fact.label}
                </dt>
                <dd className="mt-1 text-sm font-semibold text-ink-900">{fact.value}</dd>
              </div>
            ))}
          </dl>

          <div className="mt-7">
            <h2 className="font-display text-2xl font-semibold text-ink-900">
              За {animal.name}
            </h2>
            <p className="mt-2 whitespace-pre-line text-[15px] leading-relaxed text-ink-600">
              {animal.description}
            </p>
          </div>

          <div
            ref={formRef}
            className="mt-8 rounded-[2rem] border border-cream-200 bg-white p-5 shadow-[var(--shadow-card)] sm:p-6"
          >
            {animal.status === "Adopted" ? (
              <div>
                <div className="flex items-center gap-3">
                  <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-forest-100 text-forest-700">
                    <Heart className="h-5 w-5 fill-current" />
                  </span>
                  <div>
                    <h2 className="font-display text-2xl font-semibold text-ink-900">
                      Вече е осиновено
                    </h2>
                    <p className="text-sm text-ink-500">{animal.name} си намери любящ дом.</p>
                  </div>
                </div>
                <p className="mt-4 text-sm leading-relaxed text-ink-600">
                  Тази обява е затворена, но има още много други любимци, които чакат да се
                  запознаете.
                </p>
                <div className="mt-5 flex flex-col gap-2">
                  {favoriteButton}
                  <Link to="/" className="btn btn-primary w-full">
                    Разгледайте други любимци
                  </Link>
                </div>
              </div>
            ) : user?.role === "admin" ? (
              <div>
                <div className="flex items-center gap-3">
                  <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-cream-100 text-forest-700">
                    <ShieldCheck className="h-5 w-5" />
                  </span>
                  <div>
                    <h2 className="font-display text-2xl font-semibold text-ink-900">Изглед за администратор</h2>
                    <p className="text-sm text-ink-500">
                      Влезли сте като администратор.
                    </p>
                  </div>
                </div>
                <p className="mt-4 text-sm leading-relaxed text-ink-600">
                  Управлявайте тази обява, преглеждайте заявленията за осиновяване и проверявайте
                  отчетите от административния панел.
                </p>
                <div className="mt-5 grid gap-2 sm:grid-cols-2">
                  <Link to="/admin/animals" className="btn btn-primary">
                    Управление на обяви
                  </Link>
                  <Link to="/admin/applications" className="btn btn-secondary">
                    Заявления
                  </Link>
                </div>
              </div>
            ) : user?.role === "user" ? (
              myRequest?.status === "Pending" ? (
                <div>
                  <div className="flex items-start gap-3">
                    <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-sun-100 text-amber-700">
                      <Clock className="h-5 w-5" />
                    </span>
                    <div>
                      <h2 className="font-display text-2xl font-semibold text-ink-900">
                        Заявлението е в изчакване
                      </h2>
                      <p className="mt-1 text-sm text-ink-500">
                        Изпратено на {formatDate(myRequest.createdAt)}
                      </p>
                    </div>
                  </div>
                  <p className="mt-4 text-sm leading-relaxed text-ink-600">
                    Заявлението ви за осиновяване на {animal.name} е при приюта. Можете да
                    следите всяка промяна от страницата със заявленията си.
                  </p>
                  <div className="mt-5 flex flex-col gap-2">
                    <Link to="/applications" className="btn btn-primary w-full">
                      Следете заявлението
                    </Link>
                    {favoriteButton}
                  </div>
                </div>
              ) : myRequest?.status === "Approved" ? (
                <div>
                  <div className="flex items-start gap-3">
                    <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-forest-100 text-forest-700">
                      <CheckCircle2 className="h-5 w-5" />
                    </span>
                    <div>
                      <h2 className="font-display text-2xl font-semibold text-ink-900">
                        Заявлението е одобрено
                      </h2>
                      <p className="mt-1 text-sm text-ink-500">
                        Одобрено на {formatDate(myRequest.updatedAt)}
                      </p>
                    </div>
                  </div>
                  <p className="mt-4 text-sm leading-relaxed text-ink-600">
                    Поздравления! Приютът ще се свърже с вас на {user.email}, за да уреди
                    следващите стъпки по посрещането на {animal.name} у дома.
                  </p>
                  <div className="mt-5 flex flex-col gap-2">
                    <Link to="/applications" className="btn btn-primary w-full">
                      Вижте заявленията си
                    </Link>
                    {favoriteButton}
                  </div>
                </div>
              ) : (
                <div>
                  <h2 className="font-display text-2xl font-semibold text-ink-900">
                    Готови ли сте да осиновите {animal.name}?
                  </h2>
                  <p className="mt-1 text-sm text-ink-500">
                    Изпратете заявление за осиновяване и приютът ще се свърже с вас.
                  </p>

                  {myRequest?.status === "Rejected" && (
                    <div className="mt-4 flex items-start gap-2 rounded-2xl bg-rose-50 px-3.5 py-3 text-sm text-rose-700">
                      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                      Предишното ви заявление не беше одобрено. Можете да кандидатствате отново.
                    </div>
                  )}

                  {!showForm ? (
                    <div className="mt-5 flex flex-col gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setFormError("");
                          setShowForm(true);
                        }}
                        className="btn btn-primary w-full"
                      >
                        <HeartHandshake className="h-4 w-4" />
                        Започнете заявление за осиновяване
                      </button>
                      {favoriteButton}
                    </div>
                  ) : (
                    <form onSubmit={handleSubmit} className="mt-5 space-y-4">
                      {formError && (
                        <div
                          role="alert"
                          className="flex items-start gap-2 rounded-2xl bg-rose-50 px-3.5 py-3 text-sm text-rose-700"
                        >
                          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                          {formError}
                        </div>
                      )}

                      <div>
                        <label htmlFor="housing" className="label">
                          Информация за жилището
                        </label>
                        <textarea
                          id="housing"
                          rows={3}
                          required
                          value={form.housing}
                          onChange={(event) =>
                            setForm((current) => ({ ...current, housing: event.target.value }))
                          }
                          className="input resize-y"
                          placeholder="Разкажете ни за дома си, двора и кой живее там."
                        />
                      </div>

                      <div>
                        <label htmlFor="experience" className="label">
                          Опит с животни
                        </label>
                        <textarea
                          id="experience"
                          rows={3}
                          required
                          value={form.experience}
                          onChange={(event) =>
                            setForm((current) => ({ ...current, experience: event.target.value }))
                          }
                          className="input resize-y"
                          placeholder="Споделете опита си с грижа за любимци."
                        />
                      </div>

                      <div>
                        <label htmlFor="comment" className="label">
                          Коментар <span className="font-normal text-ink-500">(по избор)</span>
                        </label>
                        <textarea
                          id="comment"
                          rows={2}
                          value={form.comment}
                          onChange={(event) =>
                            setForm((current) => ({ ...current, comment: event.target.value }))
                          }
                          className="input resize-y"
                          placeholder={`Защо ${animal.name} е подходящ за дома ви?`}
                        />
                      </div>

                      <div className="flex flex-col-reverse gap-2 sm:flex-row">
                        <button
                          type="button"
                          onClick={() => {
                            setShowForm(false);
                            setFormError("");
                          }}
                          className="btn btn-ghost"
                          disabled={submitting}
                        >
                          Отказ
                        </button>
                        <button type="submit" className="btn btn-primary flex-1" disabled={submitting}>
                          {submitting ? (
                            <Loader2 className="h-4 w-4 animate-spin" />
                          ) : (
                            <Send className="h-4 w-4" />
                          )}
                          {submitting ? "Изпращане..." : "Изпратете заявление"}
                        </button>
                      </div>
                    </form>
                  )}
                </div>
              )
            ) : (
              <div>
                <h2 className="font-display text-2xl font-semibold text-ink-900">
                  Готови ли сте да осиновите {animal.name}?
                </h2>
                <p className="mt-1 text-sm leading-relaxed text-ink-600">
                  Влезте в профила си на осиновител, за да запазвате любими и да подавате
                  заявление за осиновяване.
                </p>
                <div className="mt-5 space-y-2">
                  <button type="button" onClick={goToLogin} className="btn btn-primary w-full">
                    Влезте, за да осиновите {animal.name}
                  </button>
                  <p className="text-center text-xs text-ink-500">
                    Нови сте в PawHaven?{" "}
                    <Link
                      to="/register"
                      className="font-semibold text-forest-700 hover:underline"
                    >
                      Създайте профил
                    </Link>
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
