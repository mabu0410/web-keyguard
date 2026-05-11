import { useCallback, useEffect, useState } from "react";
import axios from "axios";
import { EmptyState } from "../../components/common/EmptyState";
import { ErrorState } from "../../components/common/ErrorState";
import { LoadingState } from "../../components/common/LoadingState";
import type { ApiResponse } from "../../types/api-response";
import { fetchMyProfile, type ProfileData } from "./profile.api";

export const ProfilePage = (): JSX.Element => {
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [profile, setProfile] = useState<ProfileData | null>(null);
  const [responseMeta, setResponseMeta] = useState<Omit<ApiResponse<unknown>, "data" | "error"> | null>(null);

  const loadProfile = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const response = await fetchMyProfile();
      setResponseMeta({
        success: response.success,
        code: response.code,
        message: response.message
      });
      setProfile(response.data ?? null);
    } catch (caughtError) {
      if (axios.isAxiosError(caughtError)) {
        const statusCode = caughtError.response?.status;
        if (statusCode === 401) {
          setError("401 Unauthorized: phiên đăng nhập không hợp lệ hoặc đã hết hạn.");
        } else {
          setError(caughtError.response?.data?.message ?? "Không thể tải thông tin profile từ backend.");
        }
      } else {
        setError("Đã có lỗi không xác định khi tải profile.");
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadProfile();
  }, [loadProfile]);

  if (loading) {
    return <LoadingState title="Đang tải thông tin người dùng..." />;
  }

  if (error) {
    return <ErrorState title="Lỗi tải profile" message={error} onRetry={() => void loadProfile()} />;
  }

  if (!profile) {
    return (
      <EmptyState
        title="Không có dữ liệu profile"
        description="Backend trả về data rỗng từ endpoint /api/v1/me."
      />
    );
  }

  return (
    <section>
      <h1 className="page-title">Profile</h1>
      <p className="page-description">Dữ liệu lấy từ backend endpoint `GET /api/v1/me`.</p>

      <div className="panel">
        <div className="panel-header">
          <h2 className="panel-title">Thông tin người dùng</h2>
        </div>
        <div className="kv-grid">
          <div>
            <span className="key-label">subject</span>
            <span className="value-label">{profile.subject || "-"}</span>
          </div>
          <div>
            <span className="key-label">username</span>
            <span className="value-label">{profile.username || "-"}</span>
          </div>
          <div>
            <span className="key-label">email</span>
            <span className="value-label">{profile.email || "-"}</span>
          </div>
          <div>
            <span className="key-label">name</span>
            <span className="value-label">{profile.name || "-"}</span>
          </div>
          <div>
            <span className="key-label">authorities</span>
            <span className="value-label">
              {profile.authorities && profile.authorities.length > 0
                ? profile.authorities.join(", ")
                : "Không có authority"}
            </span>
          </div>
        </div>
      </div>

      {responseMeta && (
        <div className="panel">
          <div className="panel-header">
            <h2 className="panel-title">Metadata response</h2>
          </div>
          <pre className="code-block">{JSON.stringify(responseMeta, null, 2)}</pre>
        </div>
      )}
    </section>
  );
};

