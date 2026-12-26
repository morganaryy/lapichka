import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, PawPrint } from "lucide-react";

export default function NotFoundPage() {
  const navigate = useNavigate();

  return (
    <div className="container-page py-20">
      <div className="mx-auto max-w-lg text-center">
        <div className="mx-auto grid h-20 w-20 place-items-center rounded-[1.75rem] bg-forest-100 text-forest-700">
          <PawPrint className="h-9 w-9" />
        </div>
        <p className="eyebrow mt-6">404 · Страницата не е намерена</p>
        <h1 className="mt-2 font-display text-4xl font-semibold tracking-tight text-ink-900 sm:text-5xl">
          Тази страница се изгуби
        </h1>
        <p className="mx-auto mt-3 max-w-md text-ink-600">
          Не успяхме да намерим страницата, която търсихте. Нека ви върнем при любимците, които
          чакат да се запознаете.
        </p>
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <button type="button" onClick={() => navigate(-1)} className="btn btn-secondary">
            <ArrowLeft className="h-4 w-4" />
            Назад
          </button>
          <Link to="/" className="btn btn-primary">
            Разгледайте любимците
          </Link>
        </div>
      </div>
    </div>
  );
}
