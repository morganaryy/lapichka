import { NavLink, Outlet } from "react-router-dom";
import { ClipboardList, LayoutDashboard, PawPrint, Users } from "lucide-react";
import { useAuth } from "../../context/AuthContext";

const TABS = [
  { to: "/admin", label: "Преглед", icon: LayoutDashboard, end: true },
  { to: "/admin/animals", label: "Животни", icon: PawPrint },
  { to: "/admin/applications", label: "Заявления", icon: ClipboardList },
  { to: "/admin/users", label: "Потребители", icon: Users },
];

export default function AdminLayout() {
  const { user } = useAuth();

  return (
    <div className="container-page py-10 lg:py-14">
      <div className="flex flex-col gap-6 xl:flex-row xl:items-end xl:justify-between">
        <div>
          <p className="eyebrow">Управление на приюта</p>
          <h1 className="mt-2 font-display text-4xl font-semibold tracking-tight text-ink-900 sm:text-5xl">
            Административен панел
          </h1>
          <p className="mt-3 max-w-2xl text-ink-600">
            Добре дошли отново, {user.firstName}. Управлявайте любимците, преглеждайте заявленията
            за осиновяване, одобрявайте новите членове и следете влиянието на приюта си.
          </p>
        </div>

        <nav
          className="flex gap-1 self-start overflow-x-auto rounded-full border border-cream-200 bg-white p-1.5 shadow-sm xl:self-auto"
          aria-label="Административни раздели"
        >
          {TABS.map((tab) => {
            const Icon = tab.icon;
            return (
              <NavLink
                key={tab.to}
                to={tab.to}
                end={tab.end}
                className={({ isActive }) =>
                  `inline-flex shrink-0 items-center gap-2 rounded-full px-4 py-2.5 text-sm font-semibold transition ${
                    isActive
                      ? "bg-forest-600 text-white shadow-sm"
                      : "text-ink-600 hover:bg-cream-100 hover:text-ink-900"
                  }`
                }
              >
                <Icon className="h-4 w-4" />
                {tab.label}
              </NavLink>
            );
          })}
        </nav>
      </div>

      <div className="mt-8">
        <Outlet />
      </div>
    </div>
  );
}
