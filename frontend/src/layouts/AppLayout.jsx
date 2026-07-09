import { Bell, ChartPie, CirclePlus, CreditCard, Flag, LayoutDashboard, LogOut, Menu, PiggyBank, ReceiptText, User, Wallet, X } from "lucide-react";
import { useState } from "react";
import { NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const navGroups = [
  {
    title: "Overview",
    items: [["Dashboard", "/dashboard", LayoutDashboard]],
  },
  {
    title: "Money",
    items: [
      ["Activity", "/transactions", ReceiptText],
      ["Accounts", "/accounts", Wallet],
    ],
  },
  {
    title: "Planning",
    items: [
      ["Budgets", "/budgets", CreditCard],
      ["Goals", "/savings-goals", PiggyBank],
    ],
  },
  {
    title: "Insights",
    items: [
      ["Reports", "/reports", ChartPie],
      ["Alerts", "/notifications", Bell],
    ],
  },
  {
    title: "Account",
    items: [["Profile", "/profile", User]],
  },
];

const mobileNav = [
  ["Home", "/dashboard", LayoutDashboard],
  ["Activity", "/transactions", ReceiptText],
  ["Budgets", "/budgets", CreditCard],
];

export default function AppLayout() {
  const [open, setOpen] = useState(false);
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const firstName = user?.full_name?.split(" ")[0] || "there";
  const sectionTitle = navGroups.flatMap((group) => group.items).find(([, path]) => location.pathname === path || location.pathname.startsWith(`${path}/`))?.[0] || "FinTrack";
  const initials = (user?.full_name || "FT")
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  async function handleLogout() {
    await logout();
    navigate("/");
  }

  return (
    <div className="app-shell">
      <aside className={`sidebar ${open ? "open" : ""}`}>
        <div className="brand">
          <Flag size={24} />
          <span>FinTrack</span>
          <button className="icon-button mobile-only" onClick={() => setOpen(false)} aria-label="Close menu">
            <X size={18} />
          </button>
        </div>

        <nav className="sidebar-nav" aria-label="Main navigation">
          {navGroups.map((group) => (
            <section className="nav-section" key={group.title}>
              <p className="nav-section-title">{group.title}</p>
              {group.items.map(([label, path, Icon]) => (
                <NavLink key={path} to={path} onClick={() => setOpen(false)}>
                  <Icon size={18} />
                  <span>{label}</span>
                </NavLink>
              ))}
            </section>
          ))}
        </nav>

        <div className="sidebar-profile-card">
          <span className="user-avatar sidebar-avatar">{initials}</span>
          <div>
            <strong>{firstName}</strong>
            <small>{user?.preferred_currency || "Wallet"}</small>
          </div>
        </div>
      </aside>

      {open && <button className="mobile-scrim" type="button" aria-label="Close menu" onClick={() => setOpen(false)} />}

      <div className="main-shell">
        <header className="topbar app-header">
          <div className="header-left">
            <button className="icon-button mobile-only menu-trigger" onClick={() => setOpen(true)} aria-label="Open menu">
              <Menu size={22} />
            </button>
            <div className="header-title-block">
              <span className="header-kicker">Workspace</span>
              <strong>{sectionTitle}</strong>
            </div>
          </div>

          <div className="header-actions">
            <NavLink className="header-icon-button" to="/notifications" aria-label="Notifications">
              <Bell size={18} />
            </NavLink>
            <NavLink className="profile-chip" to="/profile">
              <span className="user-avatar">{initials}</span>
              <div>
                <span>{firstName}</span>
                <small>{user?.preferred_currency || "Wallet"}</small>
              </div>
            </NavLink>
            <button className="header-icon-button" onClick={handleLogout} aria-label="Logout" title="Logout">
              <LogOut size={18} />
            </button>
          </div>
        </header>
        <main className="content">
          <Outlet />
        </main>
      </div>

      <nav className="mobile-bottom-nav" aria-label="Primary mobile navigation">
        <NavLink to="/dashboard" onClick={() => setOpen(false)}>
          <LayoutDashboard size={20} />
          <span>Home</span>
        </NavLink>
        <NavLink to="/transactions" onClick={() => setOpen(false)}>
          <ReceiptText size={20} />
          <span>Activity</span>
        </NavLink>
        <NavLink className="mobile-primary-action" to="/transactions/new" onClick={() => setOpen(false)}>
          <CirclePlus size={24} />
          <span>Add</span>
        </NavLink>
        <NavLink to="/budgets" onClick={() => setOpen(false)}>
          <CreditCard size={20} />
          <span>Budgets</span>
        </NavLink>
        <button type="button" onClick={() => setOpen(true)}>
          <Menu size={20} />
          <span>More</span>
        </button>
      </nav>
    </div>
  );
}
