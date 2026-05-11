import { useState } from "react";
import axios from "axios";
import { testAdminPermission, type AdminTestData } from "./admin.api";
import type { ApiResponse } from "../../types/api-response";

interface AdminResultState {
  response?: ApiResponse<AdminTestData>;
  error?: string;
  statusCode?: number;
}

export const AdminPage = (): JSX.Element => {
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [result, setResult] = useState<AdminResultState>({});

  const handleAdminTest = async (): Promise<void> => {
    setIsLoading(true);
    setResult({});
    try {
      const response = await testAdminPermission();
      setResult({ response });
    } catch (caughtError) {
      if (axios.isAxiosError(caughtError)) {
        const statusCode = caughtError.response?.status;
        if (statusCode === 403) {
          setResult({
            statusCode,
            error: "403 Forbidden: tài khoản hiện tại không có ROLE_ADMIN."
          });
        } else if (statusCode === 401) {
          setResult({
            statusCode,
            error: "401 Unauthorized: access token không hợp lệ hoặc đã hết hạn."
          });
        } else {
          setResult({
            statusCode,
            error:
              (caughtError.response?.data as { message?: string } | undefined)?.message ??
              "Gọi API admin/test thất bại."
          });
        }
      } else {
        setResult({
          error: "Đã có lỗi không xác định khi gọi API admin/test."
        });
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <section>
      <h1 className="page-title">Admin Test</h1>
      <p className="page-description">
        Trang này gọi backend endpoint `GET /api/v1/admin/test` để kiểm tra quyền ROLE_ADMIN.
      </p>

      <div className="panel">
        <div className="panel-header">
          <h2 className="panel-title">Kiểm tra quyền admin</h2>
        </div>
        <button className="btn btn-primary" type="button" onClick={() => void handleAdminTest()} disabled={isLoading}>
          {isLoading ? "Đang kiểm tra..." : "Test Admin Permission"}
        </button>
      </div>

      {result.error && (
        <div className="panel panel-error">
          <div className="panel-header">
            <h2 className="panel-title">Kết quả lỗi</h2>
          </div>
          <p className="danger-text">{result.error}</p>
          {typeof result.statusCode === "number" && <p>Mã HTTP: {result.statusCode}</p>}
        </div>
      )}

      {result.response && (
        <div className="panel panel-success">
          <div className="panel-header">
            <h2 className="panel-title">Kết quả thành công</h2>
          </div>
          <p className="success-text">User có quyền ROLE_ADMIN và gọi API thành công.</p>
          <pre className="code-block">{JSON.stringify(result.response, null, 2)}</pre>
        </div>
      )}
    </section>
  );
};

