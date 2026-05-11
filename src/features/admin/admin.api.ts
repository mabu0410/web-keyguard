import api from "../../lib/axios";
import type { ApiResponse } from "../../types/api-response";

export type AdminTestData = Record<string, unknown> | string;

export const testAdminPermission = async (): Promise<ApiResponse<AdminTestData>> => {
  const response = await api.get<ApiResponse<AdminTestData>>("/admin/test");
  return response.data;
};

