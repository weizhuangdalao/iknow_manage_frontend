import axiosInstance from "../axiosInstance";

interface LoginResponse {
  username: string;
  password: string;
}
export class AuthService {
  static async login({ username, password }: LoginResponse): Promise<object> {
    const response = await axiosInstance.post("/login", {
      username,
      password,
    });
    return response;
  }
}
