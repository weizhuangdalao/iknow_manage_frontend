import axiosInstance from "../axiosInstance";
import type { ResponseSuccess } from "@/types";
import { LocalStorageUtil } from "@/utils";

interface LoginResponse {
  username: string;
  password: string;
}

export interface LoginResult {
  access_token: string;
  refresh_token: string;
  token_type: string;
}

export class AuthService {
  static async login(
    { username, password }: LoginResponse,
  ): Promise<ResponseSuccess<LoginResult>> {
    const data = new URLSearchParams();
    data.append("username", username);
    data.append("password", password);
    const response = await axiosInstance.post<
      unknown,
      ResponseSuccess<LoginResult>
    >("/auth/login", data, {
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
      },
    });
    return response;
  }
  static async logout(): Promise<ResponseSuccess<null>> {
    const response = await axiosInstance.post<
      unknown,
      ResponseSuccess<null>
    >("/auth/logout");
    return response;
  }
  static async refreshToken(): Promise<ResponseSuccess<LoginResult>> {
    const refreshToken = LocalStorageUtil.get('refresh_token')
    console.log('refreshToken', refreshToken)
    if (!refreshToken) {
      throw new Error('refresh_token is empty')
    }
    const response = await axiosInstance.get<
      unknown,
      ResponseSuccess<LoginResult>
    >("/auth/refresh_token", {
      headers: {
        "Authorization": `Bearer ${refreshToken}`,
      },
    });
    return response;
  }
}
