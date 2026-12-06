import axiosInstance from "../axiosInstance";
import type { ResponseSuccess } from "@/types";

/** 标签行（后端 TagRead） */
export interface TagItem {
  id: number;
  title: string;
  sub_title?: string;
  description?: string;
  created_at: string;
  updated_at: string;
}

/** 查询条件（后端 TagSearch）：title 为模糊匹配，分页字段是 page_size */
export interface TagQuery {
  title?: string;
  page: number;
  page_size: number;
}

/** 分页结果（后端 TagsPage） */
export interface TagPage {
  list: TagItem[];
  total: number;
  page: number;
  page_size: number;
  pages: number;
}

/** 新增 / 编辑提交体（后端 TagCreateAndUpdate） */
export interface TagPayload {
  title: string;
  sub_title?: string | null;
  description?: string | null;
}

export class TagService {
  //列表
  static async getTagList(data: TagQuery): Promise<ResponseSuccess<TagPage>> {
    return axiosInstance.post<unknown, ResponseSuccess<TagPage>>(
      "/tag/list",
      data,
    );
  }

  // 所有
  static async getAllTags(): Promise<ResponseSuccess<TagItem[]>> {
    return axiosInstance.get<unknown, ResponseSuccess<TagItem[]>>(
      "/tag",
    );
  }

  //新增
  static async createTag(data: TagPayload): Promise<ResponseSuccess<TagItem>> {
    return axiosInstance.post<unknown, ResponseSuccess<TagItem>>("/tag", data);
  }

  //修改
  static async updateTag(
    id: number,
    data: TagPayload,
  ): Promise<ResponseSuccess<TagItem>> {
    return axiosInstance.patch<unknown, ResponseSuccess<TagItem>>(
      `/tag/${id}`,
      data,
    );
  }

  //删除（后端返回 204，无响应体）
  static async deleteTag(id: number): Promise<void> {
    await axiosInstance.delete(`/tag/${id}`);
  }
}
