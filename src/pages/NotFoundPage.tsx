import { Link } from "react-router-dom";

export const NotFoundPage = (): JSX.Element => (
  <div className="state-wrap">
    <h1>404 - Page not found</h1>
    <p>Trang bạn truy cập không tồn tại.</p>
    <Link className="quick-link" to="/dashboard">
      Về Dashboard
    </Link>
  </div>
);

