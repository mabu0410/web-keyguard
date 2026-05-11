import api from "../../lib/axios";
import type { ApiResponse } from "../../types/api-response";

export interface ProfileData {
  subject: string;
  username: string;
  email?: string;
  name?: string;
  authorities?: string[];
}

export const fetchMyProfile = async (): Promise<ApiResponse<ProfileData>> => {
  const response = await api.get<ApiResponse<ProfileData>>("/me");
  return response.data;
};

