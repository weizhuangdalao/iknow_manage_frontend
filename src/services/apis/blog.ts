import axiosInstance from "../axiosInstance";

export class BlogService {
  //列表
  static async getBlogList(params: object): Promise<object> {
    const response = await axiosInstance.get("/blog", { params });
    return response;
  }
  //添加博客
  static async addBlog(data: object): Promise<{code: number; message: string, data?: object}> {
    const response: {code: number; message: string, data?: object} = await axiosInstance.post("/blog", data);
    return response;
  }
  //获取单个详情
  static async getBlogDetail(id: string): Promise<{code: number; data?: object}> {
    const response: {code: number; data?: object} = await axiosInstance.get(`/blog/${id}`);
    return response;
  }
  //修改
  static async updateBlog(id: string, data: object): Promise<{code: number; message: string}> {
    const response: {code: number; message: string} = await axiosInstance.put(`/blog/${id}`, data);
    return response;
  }
  //删除
  static async deleteBlog(id: number): Promise<{code: number; message: string}> {
    const response: {code: number; message: string} = await axiosInstance.delete(`/blog/${id}`);
    return response;
  }
}
