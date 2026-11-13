import axiosInstance from "../axiosInstance";

export class AccountService {
  //列表
  static async getAccountList(params: object): Promise<object> {
    const response = await axiosInstance.get("/users", {params});
    return response;
  }

  //删除
   static async deleteAccount(id: number): Promise<object> {
    const response = await axiosInstance.delete(`/users/${id}`);
    return response;
  }

  //修改
   static async updateAccount(id: number, data: object): Promise<object> {
    const response = await axiosInstance.patch(`/users/${id}`, data);
    return response;
  }
  //添加
    static async addAccount(data: object): Promise<object> {
    const response = await axiosInstance.post("/users", data);
    return response;
    }

}