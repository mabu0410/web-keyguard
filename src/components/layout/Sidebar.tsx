import { NavLink } from "react-router-dom";

interface SidebarProps {
  open: boolean;
  onClose: () => void;
}

const navItems = [
  { to: "/dashboard", label: "Dashboard" },
  { to: "/profile", label: "Profile" },
  { to: "/admin", label: "Admin Test" }
];

export const Sidebar = ({ open, onClose }: SidebarProps): JSX.Element => (
  <>
    <div
      className={`sidebar-backdrop ${open ? "is-visible" : ""}`}
      onClick={onClose}
      aria-hidden={!open}
    />
    <aside className={`sidebar ${open ? "is-open" : ""}`}>
      <div className="brand">
        <p className="brand-top">KeyGuard</p>
        <h1 className="brand-title">Frontend Console</h1>
      </div>
      <nav className="nav-list">
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) => `nav-item ${isActive ? "active" : ""}`}
            onClick={onClose}
          >
            {item.label}
          </NavLink>
        ))}
      </nav>
    </aside>
  </>
);

