import axiosInstance from "../axiosInstance";
import type { ResponseSuccess } from "@/types";

export interface RoleItem {
  id: number;
  name: string;
  code: string;
  description?: string;
  is_active: boolean;
  /** 后端 RoleRead 暂未返回，列表里的「权限范围」用它兜底，接口补齐后自动生效 */
  permission_ids?: number[];
  is_system?: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface RolePayload {
  name: string;
  code: string;
  description?: string;
  is_active: boolean;
  permission_ids: number[];
}

export interface RolePermission {
  role_id: number;
  permission_id: number;
  assigned_by: number;
}

export interface PageResult<T> {
  list: T[];
  total: number;
  page: number;
  page_size: number;
}

export class RoleService {
  // 列表
  static async getRoleList(
    data: object,
  ): Promise<ResponseSuccess<PageResult<RoleItem>>> {
    return axiosInstance.post<unknown, ResponseSuccess<PageResult<RoleItem>>>(
      "/role/list",
      data,
    );
  }
  //所有角色（后端返回数组，不分页），用于下拉选择
  static async getAllRoleList(): Promise<ResponseSuccess<RoleItem[]>> {
    return axiosInstance.post<unknown, ResponseSuccess<RoleItem[]>>(
      "/role/all",
    );
  }

  // 新增
  static async createRole(
    data: RolePayload,
  ): Promise<ResponseSuccess<RoleItem>> {
    return axiosInstance.post<unknown, ResponseSuccess<RoleItem>>(
      "/role",
      data,
    );
  }

  // 修改
  static async updateRole(
    id: number,
    data: RolePayload,
  ): Promise<ResponseSuccess<RoleItem>> {
    return axiosInstance.patch<unknown, ResponseSuccess<RoleItem>>(
      `/role/${id}`,
      data,
    );
  }

  // 删除
  static async deleteRole(id: number): Promise<ResponseSuccess<null>> {
    return axiosInstance.delete<unknown, ResponseSuccess<null>>(`/role/${id}`);
  }

  // 详情
  static async getRoleDetail(id: number): Promise<ResponseSuccess<RoleItem & { permissions: RolePermission[] }>> {
    return axiosInstance.get<unknown, ResponseSuccess<RoleItem & { permissions: RolePermission[] }>>(`/role/${id}`);
  }
}
