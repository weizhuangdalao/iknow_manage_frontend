import axiosInstance from "../axiosInstance";
import type { ResponseSuccess } from "@/types";

/** 权限类型：模块 → 页面 → 接口 */
export type PermissionType = "module" | "page" | "api";

export interface PermissionNode {
  id: number;
  name: string;
  code: string;
  type: PermissionType;
  description?: string;
  parent_id?: number | null;
  children?: PermissionNode[];
}

export interface PermissionPayload {
  name: string;
  code: string;
  type: PermissionType;
  /** 父级权限 id；顶级（模块）传 null */
  parent_id?: number | null;
  description?: string;
}

export class PermissionService {
  static async getPermissionTree(
    params: Record<string, string> = {},
  ): Promise<ResponseSuccess<PermissionNode[]>> {
    const query = new URLSearchParams(params).toString();
    return axiosInstance.get<unknown, ResponseSuccess<PermissionNode[]>>(
      query ? `/permissions/tree?${query}` : "/permissions/tree",
    );
  }

  static async createPermission(
    data: PermissionPayload,
  ): Promise<ResponseSuccess<PermissionNode>> {
    return axiosInstance.post<unknown, ResponseSuccess<PermissionNode>>(
      "/permissions",
      data,
    );
  }

  /** 修改权限：名称、标识、类型、父级、说明都可更新 */
  static async updatePermission(
    id: number,
    data: Partial<PermissionPayload>,
  ): Promise<ResponseSuccess<PermissionNode>> {
    return axiosInstance.patch<unknown, ResponseSuccess<PermissionNode>>(
      `/permissions/${id}`,
      data,
    );
  }

  static async deletePermission(id: number): Promise<ResponseSuccess<null>> {
    return axiosInstance.delete<unknown, ResponseSuccess<null>>(
      `/permissions/${id}`,
    );
  }
}
