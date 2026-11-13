import axiosInstance from "../axiosInstance";

export class CommonService {
  static async upload(data: object): Promise<object> {
    const response = await axiosInstance.post("/upload", data, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return response;
  }
}
