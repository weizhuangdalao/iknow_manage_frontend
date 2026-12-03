import { useEffect, useMemo, useRef, useState } from "react";
import type { ReactNode } from "react";
import { Button, Drawer, Form, Input, Switch, Tag, Tree } from "antd";
import type { TreeProps } from "antd";
import { SearchOutlined } from "@ant-design/icons";
import type { RoleItem } from "@/services/apis/role";
import type { PermissionNode } from "@/services/apis/permission";
import {
  collectIds,
  descendantIds,
  filterPermissionTree,
  flattenPermission,
} from "../permissionUtils";

export type RoleDrawerMode = "create" | "edit" | "view";

export interface RoleFormValues {
  name: string;
  code: string;
  description?: string;
  is_active: boolean;
}

const TITLES: Record<RoleDrawerMode, string> = {
  create: "新增角色",
  edit: "编辑角色",
  view: "角色详情",
};

type TreeNodes = NonNullable<TreeProps["treeData"]>;

/** 关键词高亮：只切第一处，避免正则特殊字符与多次匹配带来的复杂度 */
function highlight(text: string, keyword: string): ReactNode {
  if (!keyword) return text;
  const at = text.toLowerCase().indexOf(keyword.toLowerCase());
  if (at < 0) return text;
  return (
    <>
      {text.slice(0, at)}
      <mark className="perm-hit">{text.slice(at, at + keyword.length)}</mark>
      {text.slice(at + keyword.length)}
    </>
  );
}

/**
 * 后端树结构（id / name / children，叶子 children 为空数组）
 * → antd Tree 需要的 key / title。
 */
function toTreeNodes(nodes: PermissionNode[], keyword: string): TreeNodes {
  return nodes.map((node) => ({
    key: node.id,
    title: (
      <span className="perm-tree-node" title={`${node.name} · ${node.code}`}>
        <span className="perm-tree-name">{highlight(node.name, keyword)}</span>
        <code className="perm-tree-code">{highlight(node.code, keyword)}</code>
      </span>
    ),
    ...(node.children?.length
      ? { children: toTreeNodes(node.children, keyword) }
      : {}),
  }));
}

/**
 * 后端存权限的方式可能是「只存叶子（接口）」也可能是「全量 id（含模块/页面）」，
 * 统一收敛成叶子集合：
 * - 已经不存在的权限 id 直接忽略（权限被删过）
 * - 勾了模块/页面等价于勾选它下面所有接口权限
 * 只传叶子给 Tree 是关键：checkStrictly=false 时传父节点 id 会被理解为「子项全选」。
 */
function toLeafChecked(
  nodes: PermissionNode[],
  ids: number[] | undefined,
): number[] {
  if (!ids?.length || !nodes.length) return [];
  const flat = flattenPermission(nodes);
  const leafSet = new Set(flat.filter((item) => item.leaf).map((item) => item.id));
  const knownIds = new Set(flat.map((item) => item.id));
  const result = new Set<number>();

  for (const raw of ids) {
    const id = Number(raw);
    if (!Number.isFinite(id) || !knownIds.has(id)) continue;
    if (leafSet.has(id)) {
      result.add(id);
      continue;
    }
    descendantIds(nodes, id)
      .filter((childId) => leafSet.has(childId))
      .forEach((childId) => result.add(childId));
  }
  return [...result];
}

interface RoleFieldsProps {
  mode: RoleDrawerMode;
  role?: RoleItem & { permission_ids?: number[] };
  permissions: PermissionNode[];
  saving: boolean;
  onClose: () => void;
  onSubmit: (values: RoleFormValues, permissionIds: number[]) => Promise<void>;
}

/** 抽屉内部的表单与权限树；由外层用 key 控制重挂载，避免受控状态残留 */
function RoleFields({
  mode,
  role,
  permissions,
  saving,
  onClose,
  onSubmit,
}: RoleFieldsProps) {
  const [form] = Form.useForm<RoleFormValues>();
  const readonly = mode === "view";
  const [keyword, setKeyword] = useState("");
  const [checked, setChecked] = useState<number[]>([]);
  const [expanded, setExpanded] = useState<number[]>([]);

  const flat = useMemo(() => flattenPermission(permissions), [permissions]);
  const leafIds = useMemo(
    () => new Set(flat.filter((item) => item.leaf).map((item) => item.id)),
    [flat],
  );

  // 权限树通常比抽屉挂载晚一步到货，到货后回填已授权项并展开到页面层
  const inited = useRef(false);
  useEffect(() => {
    if (inited.current || !permissions.length) return;
    inited.current = true;
    setChecked(toLeafChecked(permissions, role?.permission_ids));
    setExpanded(collectIds(permissions, false));
  }, [permissions, role]);

  // 搜索用「命中自身保留整棵子树、命中子项保留路径」的策略，层级不会断
  const filtered = useMemo(() => {
    const kw = keyword.trim();
    return kw ? filterPermissionTree(permissions, kw) : permissions;
  }, [permissions, keyword]);

  const treeData = useMemo(
    () => toTreeNodes(filtered, keyword.trim()),
    [filtered, keyword],
  );

  // 搜索时展开命中的层级；清空关键词后恢复默认的「模块 + 页面」展开
  useEffect(() => {
    const kw = keyword.trim();
    if (!kw) {
      setExpanded(collectIds(permissions, false));
      return;
    }
    setExpanded(collectIds(filtered, false));
  }, [keyword, filtered, permissions]);

  const handleSave = async () => {
    let values: RoleFormValues;
    try {
      values = await form.validateFields();
    } catch {
      return; // 校验失败交给表单内联提示
    }
    await onSubmit(values, checked);
  };

  return (
    <div className="role-drawer-body">
      <div className="role-drawer-head">
        <span className="role-avatar role-avatar--lg" aria-hidden="true">
          {role?.name ? role.name.slice(0, 1) : "新"}
        </span>
        <div>
          <div className="role-drawer-name">{role?.name ?? "未命名角色"}</div>
          <div className="role-drawer-code">
            {role?.code ?? "保存后生成角色编码"}
          </div>
        </div>
        {role && (
          <Tag color={role.is_active ? "success" : "default"}>
            {role.is_active ? "启用" : "停用"}
          </Tag>
        )}
      </div>

      <Form<RoleFormValues>
        form={form}
        layout="vertical"
        className="role-form"
        disabled={readonly}
        initialValues={{
          name: role?.name ?? "",
          code: role?.code ?? "",
          description: role?.description ?? "",
          is_active: role?.is_active ?? true,
        }}
      >
        <Form.Item
          label="角色名称"
          name="name"
          rules={[
            { required: true, message: "请输入角色名称" },
            { max: 20, message: "最多 20 个字符" },
          ]}
        >
          <Input placeholder="如：内容运营" allowClear />
        </Form.Item>

        <Form.Item
          label="角色编码"
          name="code"
          normalize={(value: string) => value?.toUpperCase()}
          extra="用于接口鉴权的唯一标识，大写字母开头，可含数字与下划线"
          rules={[
            { required: true, message: "请输入角色编码" },
            {
              pattern: /^[A-Z][A-Z0-9_]*$/,
              message: "大写字母开头，仅可包含大写字母、数字与下划线",
            },
            { max: 32, message: "最多 32 个字符" },
          ]}
        >
          <Input placeholder="如：CONTENT_EDITOR" allowClear />
        </Form.Item>

        <Form.Item
          label="状态"
          name="is_active"
          valuePropName="checked"
          extra="停用后，该角色关联的账号将不再获得对应权限"
        >
          <Switch checkedChildren="启用" unCheckedChildren="停用" />
        </Form.Item>

        <Form.Item
          label="描述"
          name="description"
          rules={[{ max: 120, message: "最多 120 个字符" }]}
        >
          <Input.TextArea
            placeholder="简要说明这个角色的职责范围"
            rows={3}
            showCount={!readonly}
            maxLength={120}
          />
        </Form.Item>
      </Form>

      <div className="perm-head">
        <span className="perm-title">权限配置</span>
        <span className="perm-count">
          {readonly ? "已授权" : "已选"} {checked.length} / {leafIds.size}
        </span>
        <Input
          className="perm-search"
          allowClear
          prefix={<SearchOutlined />}
          placeholder="搜索权限名称 / 标识"
          value={keyword}
          onChange={(e) => setKeyword(e.target.value)}
        />
        {!readonly && (
          <span className="perm-actions">
            <Button type="link" onClick={() => setChecked([...leafIds])}>
              全选
            </Button>
            <Button type="link" onClick={() => setChecked([])}>
              清空
            </Button>
          </span>
        )}
      </div>

      <div className={`perm-tree${readonly ? " is-readonly" : ""}`}>
        {treeData.length ? (
          <Tree
            checkable
            blockNode
            showLine
            selectable={false}
            treeData={treeData}
            checkedKeys={checked}
            expandedKeys={expanded}
            onExpand={(keys) => setExpanded(keys.map(Number))}
            onCheck={(keys) => {
              const list = Array.isArray(keys) ? keys : keys.checked;
              // 只保留叶子：父级勾选在提交时没有意义，也便于计数
              setChecked(list.map(Number).filter((id) => leafIds.has(id)));
            }}
          />
        ) : (
          <div className="perm-tree-empty">
            {keyword.trim() ? "没有匹配的权限项" : "暂无权限数据"}
          </div>
        )}
      </div>

      <div className="role-drawer-actions">
        <Button onClick={onClose}>{readonly ? "关闭" : "取消"}</Button>
        {!readonly && (
          <Button type="primary" loading={saving} onClick={handleSave}>
            保存
          </Button>
        )}
      </div>
    </div>
  );
}

interface RoleDrawerProps {
  open: boolean;
  mode: RoleDrawerMode;
  role?: RoleItem & { permission_ids?: number[] };
  permissions: PermissionNode[];
  saving: boolean;
  onClose: () => void;
  onSubmit: (values: RoleFormValues, permissionIds: number[]) => Promise<void>;
}

export default function RoleDrawer({
  open,
  mode,
  role,
  permissions,
  saving,
  onClose,
  onSubmit,
}: RoleDrawerProps) {
  const [narrow, setNarrow] = useState(
    () => typeof window !== "undefined" && window.innerWidth < 640,
  );

  useEffect(() => {
    const onResize = () => setNarrow(window.innerWidth < 640);
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  return (
    <Drawer
      open={open}
      onClose={onClose}
      title={TITLES[mode]}
      placement="right"
      width={narrow ? "100%" : 580}
      destroyOnHidden
      className="role-drawer"
      styles={{ body: { padding: 0 } }}
    >
      {open && (
        <RoleFields
          key={`${mode}-${role?.id ?? "new"}`}
          mode={mode}
          role={role}
          permissions={permissions}
          saving={saving}
          onClose={onClose}
          onSubmit={onSubmit}
        />
      )}
    </Drawer>
  );
}
