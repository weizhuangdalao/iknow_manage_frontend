import axiosInstance from "../axiosInstance";
import type { ResponseSuccess } from "@/types";
import type { PageResult } from "./role";

/** 用户列表行（后端 UserRead，字段为 snake_case） */
export interface UserItem {
  id: number;
  user_name: string;
  nick_name: string | null;
  email: string | null;
  bio: string | null;
  is_active: boolean;
  avatar?: string | null;
  created_at: string;
  updated_at: string;
  /** 后端暂未返回角色关联，预留字段，接口就绪后自动生效 */
  role_ids?: number[];
}

/** 列表查询参数：后端 SearchUser，分页字段是 page_size */
export interface UserQuery {
  page?: number;
  page_size?: number;
  user_name?: string;
  nick_name?: string;
}

/** 新增/编辑提交体：后端 UserCreate / UserUpdate，字段为 camelCase */
export interface UserPayload {
  userName?: string;
  password?: string;
  email?: string | null;
  nickName?: string | null;
  bio?: string | null;
  is_active?: boolean;
  /** 用户与角色的关联，后端接口补齐后即可生效 */
  role_ids?: number[];
}

export class AccountService {
  //列表
  static async getAccountList(
    data: UserQuery,
  ): Promise<ResponseSuccess<PageResult<UserItem>>> {
    return axiosInstance.post<unknown, ResponseSuccess<PageResult<UserItem>>>(
      "/users/list",
      data,
    );
  }

  //详情
  static async getAccountDetail(
    id: number,
  ): Promise<ResponseSuccess<UserItem & {roles: {role_id: number}[]}>> {
    return axiosInstance.get<unknown, ResponseSuccess<UserItem & {roles: {role_id: number}[]}>>(
      `/users/${id}`,
    );
  }

  //删除
  static async deleteAccount(id: number): Promise<ResponseSuccess<null>> {
    return axiosInstance.delete<unknown, ResponseSuccess<null>>(`/users/${id}`);
  }

  //修改
  static async updateAccount(
    id: number,
    data: UserPayload,
  ): Promise<ResponseSuccess<UserItem>> {
    return axiosInstance.patch<unknown, ResponseSuccess<UserItem>>(
      `/users/${id}`,
      data,
    );
  }

  //添加
  static async addAccount(
    data: UserPayload,
  ): Promise<ResponseSuccess<UserItem>> {
    return axiosInstance.post<unknown, ResponseSuccess<UserItem>>(
      "/users",
      data,
    );
  }
}
