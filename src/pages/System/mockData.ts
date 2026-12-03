import type { PermissionNode } from "@/services/apis/permission";
import type { RoleItem } from "@/services/apis/role";

/**
 * 接口未就绪时的演示数据。
 * 后端就绪后会优先使用 GET /permissions/tree 与 GET /roles 的真实数据，
 * 这份数据只在请求失败时兜底，方便前端先行验收交互。
 */
const api = (
  id: number,
  name: string,
  code: string,
  description: string,
): PermissionNode => ({ id, name, code, type: "api", description });

const page = (
  id: number,
  name: string,
  code: string,
  description: string,
  children: PermissionNode[],
): PermissionNode => ({ id, name, code, type: "page", description, children });

export const demoPermissions: PermissionNode[] = [
  {
    id: 1,
    name: "工作台",
    code: "dashboard",
    type: "module",
    description: "登录后的总览入口",
    children: [
      page(101, "工作台首页", "dashboard:home", "问候语、快捷入口与系统状态", [
        api(1011, "查看", "dashboard:home:view", "查看工作台首页"),
      ]),
    ],
  },
  {
    id: 2,
    name: "内容管理",
    code: "content",
    type: "module",
    description: "博客与资源的内容维护",
    children: [
      page(201, "博客管理", "content:blog", "博客文章的增删改查", [
        api(2011, "查看", "content:blog:view", "查看博客列表与详情"),
        api(2012, "新增", "content:blog:create", "新建博客文章"),
        api(2013, "编辑", "content:blog:update", "修改已有博客文章"),
        api(2014, "删除", "content:blog:delete", "删除博客文章"),
      ]),
      page(202, "资源管理", "content:asset", "静态资源的上传与清理", [
        api(2021, "查看", "content:asset:view", "查看资源列表"),
        api(2022, "新增", "content:asset:create", "上传新资源"),
        api(2023, "编辑", "content:asset:update", "重命名或替换资源"),
        api(2024, "删除", "content:asset:delete", "删除资源"),
      ]),
    ],
  },
  {
    id: 3,
    name: "系统设置",
    code: "system",
    type: "module",
    description: "账号、角色与权限的底层配置",
    children: [
      page(301, "用户管理", "system:user", "后台账号的维护", [
        api(3011, "查看", "system:user:view", "查看账号列表"),
        api(3012, "新增", "system:user:create", "创建后台账号"),
        api(3013, "编辑", "system:user:update", "修改账号资料与状态"),
        api(3014, "删除", "system:user:delete", "删除后台账号"),
      ]),
      page(302, "角色管理", "system:role", "角色与权限的绑定关系", [
        api(3021, "查看", "system:role:view", "查看角色列表与详情"),
        api(3022, "新增", "system:role:create", "创建角色"),
        api(3023, "编辑", "system:role:update", "修改角色并调整权限"),
        api(3024, "删除", "system:role:delete", "删除角色"),
      ]),
      page(303, "权限管理", "system:permission", "权限点的总览与检索", [
        api(3031, "查看", "system:permission:view", "查看权限树"),
        api(3032, "新增", "system:permission:create", "登记新的权限点"),
        api(3033, "编辑", "system:permission:update", "修改权限点描述"),
        api(3034, "删除", "system:permission:delete", "删除权限点"),
      ]),
    ],
  },
];

export const demoRoles: RoleItem[] = [
  {
    id: 1,
    name: "超级管理员",
    code: "SUPER_ADMIN",
    description: "拥有系统全部权限，负责权限体系的最终维护",
    is_active: true,
    permission_ids: [
      1011, 2011, 2012, 2013, 2014, 2021, 2022, 2023, 2024, 3011, 3012, 3013,
      3014, 3021, 3022, 3023, 3024, 3031, 3032, 3033, 3034,
    ],
    updated_at: "2026-11-28 10:24",
  },
  {
    id: 2,
    name: "内容运营",
    code: "CONTENT_EDITOR",
    description: "负责博客与资源的内容维护，不含系统设置",
    is_active: true,
    permission_ids: [
      1011, 2011, 2012, 2013, 2014, 2021, 2022, 2023, 2024,
    ],
    updated_at: "2026-11-27 16:08",
  },
  {
    id: 3,
    name: "系统运维",
    code: "SYS_OPS",
    description: "账号、角色与权限的日常运维，不涉及内容",
    is_active: true,
    permission_ids: [
      1011, 3011, 3012, 3013, 3014, 3021, 3022, 3023, 3024, 3031, 3032, 3033,
      3034,
    ],
    updated_at: "2026-11-26 09:41",
  },
  {
    id: 4,
    name: "访客",
    code: "GUEST",
    description: "只读演示账号，仅能浏览列表与详情",
    is_active: false,
    permission_ids: [1011, 2011, 2021, 3011, 3021, 3031],
    updated_at: "2026-11-20 14:02",
  },
];
