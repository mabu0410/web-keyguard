import { Link } from "react-router-dom";
import { useAuth } from "../features/auth/useAuth";

const formatTokenPreview = (token: string | null): string => {
  if (!token) {
    return "Không có token";
  }
  if (token.length <= 36) {
    return token;
  }
  return `${token.slice(0, 18)}...${token.slice(-18)}`;
};

export const DashboardPage = (): JSX.Element => {
  const { isAuthenticated, user, accessToken, hasRole } = useAuth();

  return (
    <section>
      <h1 className="page-title">Dashboard</h1>
      <p className="page-description">
        Trạng thái đăng nhập hiện tại và token được quản lý bởi Keycloak + AuthProvider.
      </p>

      <div className="grid-cards">
        <article className="info-card">
          <h2>Auth Status</h2>
          <p className={`status-pill ${isAuthenticated ? "status-ok" : "status-bad"}`}>
            {isAuthenticated ? "Authenticated" : "Not authenticated"}
          </p>
          <p>
            User: <strong>{user?.username || "-"}</strong>
          </p>
          <p>
            Email: <strong>{user?.email || "-"}</strong>
          </p>
        </article>

        <article className="info-card">
          <h2>Roles</h2>
          <p>{user?.roles.length ? user.roles.join(", ") : "Chưa có role trong token."}</p>
          <p className={hasRole("ROLE_ADMIN") ? "success-text" : "danger-text"}>
            {hasRole("ROLE_ADMIN") ? "Có ROLE_ADMIN" : "Không có ROLE_ADMIN"}
          </p>
        </article>

        <article className="info-card">
          <h2>Access Token</h2>
          <p className="token-preview">{formatTokenPreview(accessToken)}</p>
          <p className="muted-text">
            Token sẽ tự refresh khi gần hết hạn thông qua `updateToken()` trong interceptor/AuthProvider.
          </p>
        </article>
      </div>

      <div className="panel">
        <div className="panel-header">
          <h2 className="panel-title">Điều hướng nhanh</h2>
        </div>
        <div className="quick-links">
          <Link to="/profile" className="quick-link">
            Mở Profile (/profile)
          </Link>
          <Link to="/admin" className="quick-link">
            Mở Admin Test (/admin)
          </Link>
        </div>
      </div>
    </section>
  );
};

