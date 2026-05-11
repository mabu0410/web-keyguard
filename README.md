# KeyGuard Frontend (React + Keycloak + Spring Boot)

Frontend production-ready cho hệ thống KeyGuard, dùng React + TypeScript để đăng nhập qua Keycloak và gọi backend Spring Boot Resource Server bằng JWT Bearer token.

## 1. Giới thiệu

- Frontend xác thực với Keycloak realm `keyguard`.
- Sau login, frontend lấy `access_token` và gọi backend `http://localhost:8080/api/v1`.
- Có route bảo vệ, xử lý refresh token, hiển thị trạng thái loading/error/empty.

## 2. Công nghệ sử dụng

- React 18 + TypeScript
- Vite
- React Router v6
- Axios
- keycloak-js

## 3. Cấu trúc thư mục

```text
src/
├── app/                    # App root + router
├── assets/                 # Static assets (mở rộng sau)
├── components/
│   ├── common/             # Loading/Error/Empty state
│   ├── layout/             # Sidebar/Header/Layout shell
│   └── ui/                 # UI primitives (Button)
├── config/                 # Đọc env + cấu hình keycloak
├── features/
│   ├── admin/              # Admin page + API
│   ├── auth/               # AuthProvider, useAuth, route guard
│   └── profile/            # Profile page + API /me
├── lib/                    # Axios client + token manager
├── pages/                  # Login/Dashboard/NotFound
├── styles/                 # Global CSS
├── types/                  # Type dùng chung (ApiResponse)
├── main.tsx                # Entry point
└── vite-env.d.ts           # Type cho Vite env
```

## 4. Cách cài đặt

```bash
npm install
```

## 5. Cấu hình `.env`

Tạo file `.env` từ `.env.example`:

```env
VITE_API_BASE_URL=http://localhost:8080/api/v1
VITE_KEYCLOAK_URL=http://localhost:8081
VITE_KEYCLOAK_REALM=keyguard
VITE_KEYCLOAK_CLIENT_ID=keyguard-api
```

## 6. Chạy local

```bash
npm run dev
```

Mặc định frontend chạy ở `http://localhost:5173`.

## 7. Kết nối với Keycloak

Frontend dùng `keycloak-js` với config:

- URL: `http://localhost:8081`
- Realm: `keyguard`
- Client ID: `keyguard-api`
- Init mode: `check-sso`
- PKCE: `S256`

`src/config/keycloak.ts` chịu trách nhiệm init client Keycloak.

## 8. Lấy token và gọi backend

- Login bằng `keycloak.login()`.
- Access token lưu trong session Keycloak client runtime.
- Axios request interceptor tự động gắn:
  - `Authorization: Bearer <access_token>`
- Nếu nhận `401`, response interceptor thử refresh token rồi retry 1 lần.
- Nếu refresh fail, frontend clear session và redirect `/login`.

## 9. Các route chính

- Public:
  - `/login`
- Private:
  - `/dashboard`
  - `/profile`
  - `/admin`

## 10. Luồng authentication

1. App khởi tạo `AuthProvider`.
2. `keycloak.init(check-sso)` kiểm tra session hiện tại.
3. Nếu chưa login, user ở `/login`.
4. Login thành công, Keycloak redirect về frontend.
5. Frontend có access token và gọi `GET /api/v1/me`.
6. Route private được `ProtectedRoute` bảo vệ.
7. Khi token gần hết hạn, frontend gọi `updateToken()`.

## 11. Các lỗi thường gặp

- Keycloak realm chưa tồn tại:
  - Tạo realm `keyguard`.
- Client ID sai:
  - Đảm bảo client frontend là `keyguard-api`.
- CORS lỗi:
  - Thêm cấu hình CORS cho backend (xem phần cuối README).
- 401 Unauthorized:
  - Token hết hạn, issuer sai, hoặc client cấu hình sai.
- 403 Forbidden:
  - User thiếu `ROLE_ADMIN` khi gọi `/admin/test`.
- Backend không chạy:
  - Kiểm tra backend tại `http://localhost:8080`.
- issuer-uri sai:
  - Backend phải dùng `http://localhost:8081/realms/keyguard`.

## 12. Hướng phát triển tiếp

- Bổ sung luồng refresh token chuyên sâu hơn (rotation, revoke, idle timeout).
- Role-based menu theo permission.
- User management UI.
- Permission management UI.
- Tích hợp Swagger OAuth2.
- Deploy production (Nginx + HTTPS + reverse proxy).

## Các file quan trọng

- `src/features/auth/AuthProvider.tsx`: điều phối trạng thái auth.
- `src/lib/axios.ts`: interceptor gắn token và xử lý 401.
- `src/lib/token.ts`: token manager + refresh + auth failure callback.
- `src/features/profile/ProfilePage.tsx`: gọi `/me` và render profile.
- `src/features/admin/AdminPage.tsx`: gọi `/admin/test`, hiển thị lỗi 403 rõ ràng.

## Cấu hình Keycloak Admin Console cần kiểm tra

Với client `keyguard-api`:

- Access Type: `public` (hoặc `confidential` nếu bạn có backend-for-frontend và dùng client secret).
- Standard Flow Enabled: ON.
- Direct Access Grants: ON nếu cần test bằng password grant (không bắt buộc cho browser login).
- Valid Redirect URIs:
  - `http://localhost:5173/*`
- Web Origins:
  - `http://localhost:5173`
  - Hoặc `+` để cho phép theo redirect (chỉ nên dùng khi dev).
- (Khuyến nghị) Realm roles:
  - `ADMIN` (backend có thể map thành `ROLE_ADMIN`).

## Mẫu cấu hình CORS cho Spring Boot

Nếu backend chưa mở CORS cho frontend local, thêm cấu hình:

```java
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

import java.util.List;

@Configuration
public class CorsConfig {
    @Bean
    public CorsConfigurationSource corsConfigurationSource() {
        CorsConfiguration config = new CorsConfiguration();
        config.setAllowedOrigins(List.of("http://localhost:5173"));
        config.setAllowedMethods(List.of("GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"));
        config.setAllowedHeaders(List.of("*"));
        config.setAllowCredentials(true);
        config.setExposedHeaders(List.of("Authorization"));

        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/**", config);
        return source;
    }
}
```

Và bật CORS trong `SecurityFilterChain`:

```java
http
    .cors(cors -> cors.configurationSource(corsConfigurationSource))
    .csrf(csrf -> csrf.disable());
```

## Giải thích nhanh kiến trúc

- Frontend login:
  - Dùng OIDC login qua Keycloak để nhận token.
- Backend resource server:
  - Xác minh JWT signature, issuer, exp, claims và phân quyền.
- Frontend không tự verify JWT:
  - Vì frontend không phải trust boundary; verify thật sự phải ở backend.
- Access token:
  - Chứng minh user đã authenticated, dùng khi gọi API.
- Refresh token:
  - Dùng để xin access token mới khi access token hết hạn.
- Vì sao cần `Authorization: Bearer ...`:
  - Đây là chuẩn OAuth2 Resource Server để backend nhận biết principal.
- Vì sao `/admin` cần ROLE_ADMIN:
  - Endpoint nhạy cảm, cần phân quyền server-side để tránh privilege escalation.

