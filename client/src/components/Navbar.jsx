import { useEffect, useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import {
  Bell,
  CheckCheck,
  ChevronDown,
  ClipboardList,
  Heart,
  LayoutDashboard,
  LogOut,
  Menu,
  User,
  X,
} from "lucide-react";
import Brand from "./Brand";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { api } from "../lib/api";
import { fullName, initials, timeAgo } from "../lib/format";

function MenuItem({ to, icon: Icon, label, onClick }) {
  return (
    <Link
      to={to}
      onClick={onClick}
      className="flex items-center gap-2.5 rounded-2xl px-3 py-2 text-sm font-medium text-ink-700 transition hover:bg-forest-50 hover:text-forest-800"
    >
      <Icon className="h-4 w-4" />
      {label}
    </Link>
  );
}

export default function Navbar() {
  const { user, logout } = useAuth();
  const { notify } = useToast();
  const location = useLocation();
  const navigate = useNavigate();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);

  const unread = notifications.filter((item) => !item.isRead).length;
  const signInState = { from: `${location.pathname}${location.search}` };

  useEffect(() => {
    setMobileOpen(false);
    setMenuOpen(false);
    setNotifOpen(false);
  }, [location.pathname, location.search]);

  useEffect(() => {
    let active = true;

    if (user?.role !== "admin") {
      setNotifications([]);
      return undefined;
    }

    api("/notifications")
      .then((data) => {
        if (active) setNotifications(data);
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, [user?.id, user?.role, location.pathname]);

  const navLinks =
    user?.role === "admin"
      ? [
          { to: "/", label: "Разгледайте любимци", end: true },
          { to: "/admin", label: "Панел" },
        ]
      : user
        ? [
            { to: "/", label: "Разгледайте любимци", end: true },
            { to: "/favorites", label: "Любими" },
            { to: "/applications", label: "Моите заявления" },
          ]
        : [{ to: "/", label: "Разгледайте любимци", end: true }];

  function navClass({ isActive }) {
    return `rounded-full px-4 py-2 text-sm font-medium transition ${
      isActive
        ? "bg-forest-50 text-forest-800"
        : "text-ink-700 hover:bg-cream-100 hover:text-ink-900"
    }`;
  }

  function closeMenus() {
    setMenuOpen(false);
    setNotifOpen(false);
  }

  async function handleLogout() {
    closeMenus();
    setMobileOpen(false);
    await logout();
    notify("Излязохте от профила си.");
    navigate("/");
  }

  async function handleNotificationClick(notification) {
    if (!notification.isRead) {
      setNotifications((current) =>
        current.map((item) => (item.id === notification.id ? { ...item, isRead: true } : item)),
      );
      api(`/notifications/${notification.id}/read`, { method: "PATCH" }).catch(() => {});
    }
    setNotifOpen(false);
    navigate("/admin/applications", { state: { refresh: Date.now() } });
  }

  async function markAllRead() {
    const previous = notifications;
    setNotifications((current) => current.map((item) => ({ ...item, isRead: true })));
    try {
      await api("/notifications/read-all", { method: "POST" });
    } catch (err) {
      setNotifications(previous);
      notify(err.message, "error");
    }
  }

  const notificationBell =
    user?.role !== "admin" ? null : (
      <div className="relative">
        <button
          type="button"
          onClick={() => {
            setNotifOpen((open) => !open);
            setMenuOpen(false);
          }}
          className="relative grid h-10 w-10 place-items-center rounded-full text-ink-700 transition hover:bg-cream-100 hover:text-forest-800"
          aria-label={`Известия${unread ? `, ${unread} ${unread === 1 ? "непрочетено" : "непрочетени"}` : ""}`}
          aria-expanded={notifOpen}
        >
          <Bell className="h-5 w-5" />
          {unread > 0 && (
            <span className="absolute right-0.5 top-0.5 grid h-4.5 min-w-4.5 place-items-center rounded-full bg-clay-500 px-1 text-[10px] font-bold leading-none text-white ring-2 ring-cream-50">
              {unread > 9 ? "9+" : unread}
            </span>
          )}
        </button>

        {notifOpen && (
          <>
            <button
              type="button"
              className="fixed inset-0 z-30 cursor-default"
              onClick={() => setNotifOpen(false)}
              aria-label="Затвори известията"
              tabIndex={-1}
            />
            <div className="absolute -right-12 top-full z-40 mt-3 w-[min(22rem,calc(100vw-2rem))] animate-fade-up overflow-hidden rounded-3xl border border-cream-200 bg-white shadow-[var(--shadow-soft)] sm:right-0">
              <div className="flex items-center justify-between gap-3 border-b border-cream-100 px-4 py-3.5">
                <div>
                  <p className="text-sm font-semibold text-ink-900">Известия</p>
                  <p className="text-xs text-ink-500">
                    {unread ? `${unread} ${unread === 1 ? "непрочетено" : "непрочетени"}` : "Всичко е прочетено"}
                  </p>
                </div>
                {unread > 0 && (
                  <button
                    type="button"
                    onClick={markAllRead}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-forest-700 transition hover:text-forest-900"
                  >
                    <CheckCheck className="h-3.5 w-3.5" />
                    Отбележи всички като прочетени
                  </button>
                )}
              </div>
              <div className="max-h-80 overflow-y-auto">
                {notifications.length === 0 ? (
                  <p className="px-4 py-8 text-center text-sm text-ink-500">Още няма известия.</p>
                ) : (
                  notifications.map((notification) => (
                    <button
                      key={notification.id}
                      type="button"
                      onClick={() => handleNotificationClick(notification)}
                      className={`flex w-full items-start gap-3 border-b border-cream-100 px-4 py-3 text-left transition last:border-b-0 hover:bg-cream-50 ${
                        notification.isRead ? "" : "bg-forest-50/70"
                      }`}
                    >
                      <span
                        className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${
                          notification.isRead ? "bg-cream-300" : "bg-clay-500"
                        }`}
                      />
                      <span className="min-w-0 flex-1">
                        <span className="block text-sm leading-snug text-ink-900">
                          {notification.message}
                        </span>
                        <span className="mt-1 block text-xs text-ink-500">
                          {timeAgo(notification.createdAt)}
                        </span>
                      </span>
                    </button>
                  ))
                )}
              </div>
            </div>
          </>
        )}
      </div>
    );

  return (
    <header className="sticky top-0 z-40 border-b border-cream-200/70 bg-cream-50/85 backdrop-blur-xl">
      <div className="container-page flex h-[72px] items-center justify-between gap-4">
        <div className="flex items-center gap-8">
          <Brand onClick={() => setMobileOpen(false)} />
          <nav className="hidden items-center gap-1 lg:flex" aria-label="Основна навигация">
            {navLinks.map((link) => (
              <NavLink key={link.to} to={link.to} end={link.end} className={navClass}>
                {link.label}
              </NavLink>
            ))}
          </nav>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2">
          {notificationBell}

          {user ? (
            <div className="relative hidden lg:block">
              <button
                type="button"
                onClick={() => {
                  setMenuOpen((open) => !open);
                  setNotifOpen(false);
                }}
                className="flex items-center gap-2 rounded-full border border-cream-200 bg-white py-1.5 pl-1.5 pr-3 text-left transition hover:border-forest-200 hover:bg-cream-50"
                aria-expanded={menuOpen}
                aria-label="Меню на профила"
              >
                <span
                  className={`grid h-8 w-8 place-items-center rounded-full text-xs font-bold ${
                    user.role === "admin"
                      ? "bg-forest-700 text-cream-50"
                      : "bg-clay-100 text-clay-600"
                  }`}
                >
                  {initials(user.firstName, user.lastName)}
                </span>
                <span className="hidden text-sm font-semibold text-ink-900 xl:block">
                  {user.firstName}
                </span>
                <ChevronDown
                  className={`h-4 w-4 text-ink-500 transition ${menuOpen ? "rotate-180" : ""}`}
                />
              </button>

              {menuOpen && (
                <>
                  <button
                    type="button"
                    className="fixed inset-0 z-30 cursor-default"
                    onClick={() => setMenuOpen(false)}
                    aria-label="Затвори менюто на профила"
                    tabIndex={-1}
                  />
                  <div className="absolute right-0 top-full z-40 mt-3 w-64 animate-fade-up rounded-3xl border border-cream-200 bg-white p-2 shadow-[var(--shadow-soft)]">
                    <div className="px-3 py-2">
                      <p className="truncate text-sm font-semibold text-ink-900">
                        {fullName(user)}
                      </p>
                      <p className="truncate text-xs text-ink-500">{user.email}</p>
                    </div>
                    <div className="my-1 h-px bg-cream-100" />
                    <MenuItem
                      to="/profile"
                      icon={User}
                      label="Моят профил"
                      onClick={() => setMenuOpen(false)}
                    />
                    {user.role === "user" && (
                      <>
                        <MenuItem
                          to="/favorites"
                          icon={Heart}
                          label="Любими"
                          onClick={() => setMenuOpen(false)}
                        />
                        <MenuItem
                          to="/applications"
                          icon={ClipboardList}
                          label="Моите заявления"
                          onClick={() => setMenuOpen(false)}
                        />
                      </>
                    )}
                    {user.role === "admin" && (
                      <MenuItem
                        to="/admin"
                        icon={LayoutDashboard}
                        label="Административен панел"
                        onClick={() => setMenuOpen(false)}
                      />
                    )}
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="flex w-full items-center gap-2.5 rounded-2xl px-3 py-2 text-sm font-medium text-rose-600 transition hover:bg-rose-50"
                    >
                      <LogOut className="h-4 w-4" />
                      Изход
                    </button>
                  </div>
                </>
              )}
            </div>
          ) : (
            <div className="hidden items-center gap-2 lg:flex">
              <Link to="/login" state={signInState} className="btn btn-ghost">
                Вход
              </Link>
              <Link to="/register" className="btn btn-primary">
                Присъединете се
              </Link>
            </div>
          )}

          <button
            type="button"
            onClick={() => {
              setMobileOpen((open) => !open);
              closeMenus();
            }}
            className="grid h-10 w-10 place-items-center rounded-full text-ink-700 transition hover:bg-cream-100 lg:hidden"
            aria-label="Покажи или скрий менюто"
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="max-h-[calc(100vh-72px)] overflow-y-auto border-t border-cream-200 bg-cream-50 lg:hidden">
          <div className="container-page space-y-1 py-4">
            {user && (
              <div className="mb-3 flex items-center gap-3 rounded-2xl bg-white p-3">
                <span
                  className={`grid h-10 w-10 shrink-0 place-items-center rounded-full text-sm font-bold ${
                    user.role === "admin"
                      ? "bg-forest-700 text-cream-50"
                      : "bg-clay-100 text-clay-600"
                  }`}
                >
                  {initials(user.firstName, user.lastName)}
                </span>
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-ink-900">{fullName(user)}</p>
                  <p className="truncate text-xs text-ink-500">
                    {user.role === "admin" ? "Администратор" : "Осиновител"} · {user.email}
                  </p>
                </div>
              </div>
            )}

            {navLinks.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.end}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `block rounded-2xl px-4 py-3 text-sm font-semibold transition ${
                    isActive
                      ? "bg-forest-50 text-forest-800"
                      : "text-ink-700 hover:bg-white"
                  }`
                }
              >
                {link.label}
              </NavLink>
            ))}

            {user && (
              <NavLink
                to="/profile"
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `block rounded-2xl px-4 py-3 text-sm font-semibold transition ${
                    isActive
                      ? "bg-forest-50 text-forest-800"
                      : "text-ink-700 hover:bg-white"
                  }`
                }
              >
                Моят профил
              </NavLink>
            )}

            <div className="mt-3 border-t border-cream-200 pt-3">
              {user ? (
                <button
                  type="button"
                  onClick={handleLogout}
                  className="flex w-full items-center justify-center gap-2 rounded-full border border-rose-200 bg-white px-4 py-3 text-sm font-semibold text-rose-600 transition hover:bg-rose-50"
                >
                  <LogOut className="h-4 w-4" />
                  Изход
                </button>
              ) : (
                <div className="grid grid-cols-2 gap-2">
                  <Link
                    to="/login"
                    state={signInState}
                    onClick={() => setMobileOpen(false)}
                    className="btn btn-secondary"
                  >
                    Вход
                  </Link>
                  <Link
                    to="/register"
                    onClick={() => setMobileOpen(false)}
                    className="btn btn-primary"
                  >
                    Присъединете се
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
