import type { PermissionNode, PermissionType } from "@/services/apis/permission";

/** 权限类型的三档（模块 → 页面 → 接口），层级由小到大 */
export const PERMISSION_TYPES: PermissionType[] = ["module", "page", "api"];

export const PERMISSION_TYPE_LABEL: Record<PermissionType, string> = {
  module: "模块",
  page: "页面",
  api: "接口",
};

export const PERMISSION_TYPE_LEVEL: Record<PermissionType, number> = {
  module: 0,
  page: 1,
  api: 2,
};

/** 后端历史数据里可能仍是 action，统一按接口权限处理 */
export function normalizePermissionType(type: string): PermissionType {
  if (type === "module" || type === "page" || type === "api") return type;
  return "api";
}

/** 把接口返回的整棵树归一化，避免历史类型值（action）污染 UI */
export function normalizePermissionTree(
  nodes: PermissionNode[],
): PermissionNode[] {
  return nodes.map((node) => ({
    ...node,
    type: normalizePermissionType(node.type),
    ...(node.children?.length
      ? { children: normalizePermissionTree(node.children) }
      : {}),
  }));
}

/** 扁平化后的权限项：带上所属模块名，便于角色列表里汇总「权限范围」 */
export interface FlatPermission {
  id: number;
  name: string;
  code: string;
  type: PermissionType;
  moduleName: string;
  /** 叶子节点（接口权限），角色保存时只存叶子 id */
  leaf: boolean;
}

export function flattenPermission(
  nodes: PermissionNode[],
  moduleName = "",
): FlatPermission[] {
  const result: FlatPermission[] = [];
  for (const node of nodes) {
    const currentModule = node.type === "module" ? node.name : moduleName;
    const leaf = !node.children?.length;
    result.push({
      id: node.id,
      name: node.name,
      code: node.code,
      type: node.type,
      moduleName: currentModule,
      leaf,
    });
    if (node.children?.length) {
      result.push(...flattenPermission(node.children, currentModule));
    }
  }
  return result;
}

/** 统计模块 / 页面 / 接口三类权限数量 */
export function countPermission(nodes: PermissionNode[]) {
  const counter = { module: 0, page: 0, api: 0 };
  const walk = (list: PermissionNode[]) => {
    for (const node of list) {
      counter[normalizePermissionType(node.type)] += 1;
      if (node.children?.length) walk(node.children);
    }
  };
  walk(nodes);
  return counter;
}


/** 搜索过滤：命中自身则保留整棵子树，命中子孙则保留路径 */
export function filterPermissionTree(
  nodes: PermissionNode[],
  keyword: string,
): PermissionNode[] {
  const kw = keyword.trim().toLowerCase();
  if (!kw) return nodes;

  const walk = (list: PermissionNode[]): PermissionNode[] =>
    list.flatMap((node) => {
      const hit =
        node.name.toLowerCase().includes(kw) ||
        node.code.toLowerCase().includes(kw);
      if (hit) return [node];
      const children = node.children ? walk(node.children) : [];
      return children.length ? [{ ...node, children }] : [];
    });

  return walk(nodes);
}

/**
 * 按类型筛选：只保留该类型的节点，同时保留其上级作为路径上下文，
 * 这样嵌套表格的层级仍然成立（不会把模块的子树整片带出来）。
 */
export function filterPermissionTreeByType(
  nodes: PermissionNode[],
  type: PermissionType,
): PermissionNode[] {
  return nodes.flatMap((node): PermissionNode[] => {
    if (normalizePermissionType(node.type) === type) {
      return [
        {
          id: node.id,
          name: node.name,
          code: node.code,
          type,
          description: node.description,
        },
      ];
    }
    const children = node.children
      ? filterPermissionTreeByType(node.children, type)
      : [];
    return children.length ? [{ ...node, children }] : [];
  });
}

/** 收集所有节点 id（用于「展开全部」与搜索后自动展开） */
export function collectIds(nodes: PermissionNode[], withLeaf = true): number[] {
  const ids: number[] = [];
  const walk = (list: PermissionNode[]) => {
    for (const node of list) {
      if (withLeaf || node.children?.length) ids.push(node.id);
      if (node.children?.length) walk(node.children);
    }
  };
  walk(nodes);
  return ids;
}

export interface PermTreeNode {
  key: number;
  title: string;
  children?: PermTreeNode[];
}

/** 从根到目标节点的完整路径（找不到返回空数组） */
export function findPermissionPath(
  nodes: PermissionNode[],
  id: number,
  trail: PermissionNode[] = [],
): PermissionNode[] {
  for (const node of nodes) {
    const next = [...trail, node];
    if (node.id === id) return next;
    if (node.children?.length) {
      const found = findPermissionPath(node.children, id, next);
      if (found.length) return found;
    }
  }
  return [];
}

/** 取出某个节点（连带其子树），找不到返回 undefined */
export function findPermission(
  nodes: PermissionNode[],
  id: number,
): PermissionNode | undefined {
  for (const node of nodes) {
    if (node.id === id) return node;
    if (node.children?.length) {
      const found = findPermission(node.children, id);
      if (found) return found;
    }
  }
  return undefined;
}

/** 某个节点的全部子孙 id（不含自身），用于禁止把父级选成自己的下级 */
export function descendantIds(nodes: PermissionNode[], id: number): number[] {
  const target = findPermission(nodes, id);
  return target ? collectIds(target.children ?? []) : [];
}



