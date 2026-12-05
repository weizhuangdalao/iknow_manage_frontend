import axiosInstance from "../axiosInstance";
import type { ResponseSuccess } from "@/types";

/** 博客行（后端 BlogRead）。id 是 UUID 字符串，不是自增数字 */
export interface BlogItem {
  id: string;
  title: string;
  summary: string | null;
  content: string;
  type: number | null;
  is_published: boolean;
  published_at: string | null;
  author_id: number | null;
  /** 关联的标签 id */
  tags: number[] | null;
  created_at: string;
  updated_at: string;
}

/** 查询条件（后端 BlogSearch）。title 为模糊匹配，分页字段是 page_size */
export interface BlogQuery {
  title?: string;
  type?: number;
  is_published?: boolean;
  page: number;
  page_size: number;
}

/** 分页结果（后端 BlogPage） */
export interface BlogPage {
  list: BlogItem[];
  total: number;
  page: number;
  page_size: number;
  pages: number;
}

/** 新增 / 编辑提交体（后端 BlogCreateAndUpdate） */
export interface BlogPayload {
  title: string;
  summary?: string | null;
  content: string;
  type?: number | null;
  is_published: boolean;
  tags: number[] | null;
}

export class BlogService {
  //列表
  static async getBlogList(data: BlogQuery): Promise<ResponseSuccess<BlogPage>> {
    return axiosInstance.post<unknown, ResponseSuccess<BlogPage>>(
      "/blogs/list",
      data,
    );
  }

  //获取单个详情
  static async getBlogDetail(id: string): Promise<ResponseSuccess<BlogItem>> {
    return axiosInstance.get<unknown, ResponseSuccess<BlogItem>>(`/blogs/${id}`);
  }

  //新增（后端返回 201）
  static async addBlog(data: BlogPayload): Promise<ResponseSuccess<BlogItem>> {
    return axiosInstance.post<unknown, ResponseSuccess<BlogItem>>("/blogs", data);
  }

  //修改（后端是 PATCH，不是 PUT）
  static async updateBlog(
    id: string,
    data: BlogPayload,
  ): Promise<ResponseSuccess<BlogItem>> {
    return axiosInstance.patch<unknown, ResponseSuccess<BlogItem>>(
      `/blogs/${id}`,
      data,
    );
  }

  //删除
  static async deleteBlog(id: string): Promise<ResponseSuccess<null>> {
    return axiosInstance.delete<unknown, ResponseSuccess<null>>(`/blogs/${id}`);
  }
}
