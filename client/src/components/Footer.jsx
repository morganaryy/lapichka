import { Link } from "react-router-dom";
import { Heart, Mail, ShieldCheck } from "lucide-react";
import Brand from "./Brand";
import { useAuth } from "../context/AuthContext";

const CURRENT_YEAR = new Date().getFullYear();

export default function Footer() {
  const { user, config } = useAuth();

  return (
    <footer className="mt-20 bg-forest-900 text-cream-100">
      <div className="container-page grid gap-10 py-14 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <Brand inverted />
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-forest-100/80">
            PawHaven свързва спасени животни с грижовни хора. Разглеждайте, запазвайте любими и
            изпращайте заявления за осиновяване — всичко на едно спокойно и просто място.
          </p>
          <p className="mt-5 inline-flex items-center gap-2 rounded-full bg-white/5 px-3.5 py-1.5 text-xs font-medium text-forest-100/80 ring-1 ring-white/10">
            <ShieldCheck className="h-3.5 w-3.5" />
            {config.demoMode ? "Демо режим · данните се нулират при рестартиране на сървъра" : "Свързано със Supabase"}
          </p>
        </div>

        <div>
          <h3 className="text-sm font-semibold uppercase tracking-[0.16em] text-cream-50">
            Разгледайте
          </h3>
          <ul className="mt-4 space-y-2.5 text-sm text-forest-100/80">
            <li>
              <Link to="/" className="transition hover:text-white">
                Разгледайте любимци
              </Link>
            </li>
            {user?.role === "user" && (
              <>
                <li>
                  <Link to="/favorites" className="transition hover:text-white">
                    Любими
                  </Link>
                </li>
                <li>
                  <Link to="/applications" className="transition hover:text-white">
                    Моите заявления
                  </Link>
                </li>
              </>
            )}
            {user?.role === "admin" && (
              <li>
                <Link to="/admin" className="transition hover:text-white">
                  Административен панел
                </Link>
              </li>
            )}
          </ul>
        </div>

        <div>
          <h3 className="text-sm font-semibold uppercase tracking-[0.16em] text-cream-50">
            Профил
          </h3>
          <ul className="mt-4 space-y-2.5 text-sm text-forest-100/80">
            {user ? (
              <>
                <li>
                  <Link to="/profile" className="transition hover:text-white">
                    Моят профил
                  </Link>
                </li>
                <li className="inline-flex items-center gap-1.5">
                  <Heart className="h-3.5 w-3.5 text-clay-400" />
                  Влезли сте като {user.firstName}
                </li>
              </>
            ) : (
              <>
                <li>
                  <Link to="/login" className="transition hover:text-white">
                    Вход
                  </Link>
                </li>
                <li>
                  <Link to="/register" className="transition hover:text-white">
                    Създайте профил
                  </Link>
                </li>
                <li>
                  <Link to="/forgot-password" className="transition hover:text-white">
                    Забравена парола
                  </Link>
                </li>
              </>
            )}
            <li className="inline-flex items-center gap-1.5 text-forest-100/60">
              <Mail className="h-3.5 w-3.5" />
              hello@pawhaven.local
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="container-page flex flex-col gap-2 py-5 text-xs text-forest-100/60 sm:flex-row sm:items-center sm:justify-between">
          <p>© {CURRENT_YEAR} PawHaven. Всяка лапичка заслужава дом.</p>
          <p>Информационна система за осиновяване на домашни любимци · Дипломен MVP</p>
        </div>
      </div>
    </footer>
  );
}
