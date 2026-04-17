import { Link, NavLink } from "react-router-dom";
import { Shield, LogOut } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useAdminUi } from "../hooks/useAdminUi";

const AppLayout = ({ children }) => {
  const { user, logout } = useAuth();
  const ui = useAdminUi();

  return (
    <div className={ui.shell}>
      <header className={ui.header}>
        <div className="mx-auto max-w-7xl px-4 py-3 flex items-center justify-between gap-3">
          <Link to="/dashboard" className={ui.brand}>
            <Shield size={20} className={ui.dark ? "text-violet-400" : undefined} />
            <span>Digital Warranty</span>
            {ui.dark && (
              <span className="rounded-md border border-violet-500/40 bg-violet-950/50 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-violet-200">
                Admin
              </span>
            )}
          </Link>
          <nav className="flex items-center gap-2 sm:gap-4 text-sm flex-wrap justify-end">
            <NavLink to="/dashboard" className={ui.navLink}>
              Dashboard
            </NavLink>
            <NavLink to="/products/new" className={ui.navLink}>
              Add product
            </NavLink>
            {user?.role === "admin" && (
              <NavLink to="/admin" className={ui.navLink}>
                Admin console
              </NavLink>
            )}
            <button type="button" onClick={logout} className={ui.logout}>
              <LogOut size={16} /> Logout
            </button>
          </nav>
        </div>
      </header>
      <main className="mx-auto max-w-7xl px-4 py-6">{children}</main>
    </div>
  );
};

export default AppLayout;
