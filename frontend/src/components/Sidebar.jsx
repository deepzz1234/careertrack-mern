import { NavLink, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  Briefcase,
  FilePlus2,
  LogOut,
  Sun,
  Moon,
  ChevronsLeft,
  X,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";
import { useToast } from "../context/ToastContext";
import Avatar from "./ui/Avatar";
import Brand from "./Brand";

const NAV_ITEMS = [
  { to: "/dashboard", icon: LayoutDashboard, label: "Dashboard" },
  { to: "/jobs", icon: Briefcase, label: "Applications" },
  { to: "/jobs/add", icon: FilePlus2, label: "Add Application" },
];

/**
 * Premium collapsible sidebar.
 * Desktop: collapse button toggles an icon rail (state owned by layout).
 * Mobile (≤820px): becomes a slide-in drawer with backdrop.
 */
const Sidebar = ({ collapsed, onToggleCollapse, mobileOpen, onCloseMobile }) => {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const toast = useToast();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    toast.success("You have been signed out.");
    navigate("/login", { replace: true });
  };

  return (
    <>
      {mobileOpen && (
        <button
          type="button"
          className="sidebar-backdrop"
          aria-label="Close navigation menu"
          onClick={onCloseMobile}
        />
      )}
      <aside
        className={`sidebar ${collapsed ? "collapsed" : ""} ${mobileOpen ? "open" : ""}`}
        aria-label="Primary navigation"
      >
        <div className="sidebar-brand-row">
          <Brand />
          <button
            type="button"
            className="sidebar-collapse-btn"
            onClick={onToggleCollapse}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            aria-expanded={!collapsed}
            title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            <ChevronsLeft size={17} aria-hidden="true" />
          </button>
          <button
            type="button"
            className="sidebar-collapse-btn sidebar-close-mobile"
            onClick={onCloseMobile}
            aria-label="Close navigation menu"
            style={{ display: "none" }}
          >
            <X size={17} aria-hidden="true" />
          </button>
        </div>

        <nav className="sidebar-nav">
          <p className="sidebar-section-title">Workspace</p>
          {NAV_ITEMS.map(({ to, icon: Icon, label }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) => `nav-link${isActive ? " active" : ""}`}
              onClick={onCloseMobile}
              title={collapsed ? label : undefined}
            >
              <Icon size={19} aria-hidden="true" />
              <span className="nav-label">{label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-footer">
          <div className="sidebar-user">
            <Avatar name={user?.name} size="md" />
            <div className="user-meta">
              <p className="user-name">{user?.name || "User"}</p>
              <p className="user-email">{user?.email || ""}</p>
            </div>
          </div>
          <div className="sidebar-actions">
            <button
              type="button"
              className="sidebar-action-btn"
              onClick={toggleTheme}
              aria-label={theme === "dark" ? "Switch to light theme" : "Switch to dark theme"}
              title={theme === "dark" ? "Light theme" : "Dark theme"}
            >
              {theme === "dark" ? (
                <Sun size={17} aria-hidden="true" />
              ) : (
                <Moon size={17} aria-hidden="true" />
              )}
              <span className="logout-label">{theme === "dark" ? "Light" : "Dark"}</span>
            </button>
            <button
              type="button"
              className="sidebar-action-btn"
              onClick={handleLogout}
              title="Sign out"
              aria-label="Sign out"
            >
              <LogOut size={17} aria-hidden="true" />
              <span className="logout-label">Logout</span>
            </button>
          </div>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
