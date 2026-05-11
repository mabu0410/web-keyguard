import { useMemo } from "react";
import { useLocation } from "react-router-dom";
import { useAuth } from "../../features/auth/useAuth";
import { Button } from "../ui/Button";

interface HeaderProps {
  onToggleSidebar: () => void;
}

const titleByRoute: Record<string, string> = {
  "/dashboard": "Dashboard",
  "/profile": "Profile",
  "/admin": "Admin Test"
};

export const Header = ({ onToggleSidebar }: HeaderProps): JSX.Element => {
  const { pathname } = useLocation();
  const { user, logout } = useAuth();

  const pageTitle = useMemo(() => titleByRoute[pathname] ?? "KeyGuard", [pathname]);

  return (
    <header className="topbar">
      <div className="topbar-left">
        <button className="menu-button" type="button" onClick={onToggleSidebar} aria-label="Toggle navigation">
          ☰
        </button>
        <div>
          <p className="topbar-subtitle">OAuth2 Resource Access</p>
          <h2 className="topbar-title">{pageTitle}</h2>
        </div>
      </div>
      <div className="topbar-right">
        <div className="user-badge">
          <span className="dot" />
          <span>{user?.username || "anonymous"}</span>
        </div>
        <Button variant="secondary" onClick={() => void logout()}>
          Logout
        </Button>
      </div>
    </header>
  );
};

