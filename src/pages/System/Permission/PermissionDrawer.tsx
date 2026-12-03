import { useEffect, useMemo, useState } from "react";
import { Button, Drawer, Form, Input, Select } from "antd";
import type { PermissionNode, PermissionType } from "@/services/apis/permission";
import {
  PERMISSION_TYPE_LABEL,
  PERMISSION_TYPE_LEVEL,
  PERMISSION_TYPES,
  descendantIds,
  flattenPermission,
  normalizePermissionType,
} from "../permissionUtils";

export type PermissionDrawerMode = "create" | "view" | "edit";

export interface PermissionFormValues {
  name: string;
  code: string;
  type: PermissionType;
  parent_id?: number;
  description?: string;
}

const TITLES: Record<PermissionDrawerMode, string> = {
  create: "新增权限",
  view: "权限详情",
  edit: "编辑权限",
};

const SAVE_TEXT: Record<PermissionDrawerMode, string> = {
  create: "创建",
  view: "关闭",
  edit: "保存修改",
};

const TYPE_OPTIONS = PERMISSION_TYPES.map((type) => ({
  value: type,
  label: `${PERMISSION_TYPE_LABEL[type]}（${type}）`,
}));

interface PermissionFieldsProps {
  mode: PermissionDrawerMode;
  node?: PermissionNode;
  parent?: PermissionNode;
  nodes: PermissionNode[];
  saving: boolean;
  onClose: () => void;
  onSubmit: (values: PermissionFormValues) => Promise<void>;
}

/** 抽屉内部表单；由外层用 key 控制重挂载，避免上一次的输入残留 */
function PermissionFields({
  mode,
  node,
  parent,
  nodes,
  saving,
  onClose,
  onSubmit,
}: PermissionFieldsProps) {
  const [form] = Form.useForm<PermissionFormValues>();
  const readonly = mode === "view";
  const editing = mode === "edit";
  const selectedType: PermissionType =
    Form.useWatch("type", form) ?? node?.type ?? "api";

  // 编辑时不能把自己或自己的子孙挂成父级，否则树会成环
  const blockedIds = useMemo(() => {
    if (!editing || !node) return new Set<number>();
    return new Set([node.id, ...descendantIds(nodes, node.id)]);
  }, [editing, node, nodes]);

  // 父级只允许选择「层级更高」的节点：页面挂在模块下，接口挂在模块/页面下
  const parentOptions = useMemo(() => {
    const level = PERMISSION_TYPE_LEVEL[selectedType];
    return flattenPermission(nodes)
      .filter(
        (item) =>
          PERMISSION_TYPE_LEVEL[item.type] < level && !blockedIds.has(item.id),
      )
      .map((item) => ({
        value: item.id,
        label: `${item.name} · ${item.code}`,
      }));
  }, [nodes, selectedType, blockedIds]);

  // 已有子项的节点不能改成「接口」等过深的层级，否则子项会变成非法层级
  const childMinLevel = useMemo(() => {
    if (!node?.children?.length) return Number.POSITIVE_INFINITY;
    return Math.min(
      ...node.children.map(
        (child) => PERMISSION_TYPE_LEVEL[normalizePermissionType(child.type)],
      ),
    );
  }, [node]);

  const typeOptions = useMemo(
    () =>
      TYPE_OPTIONS.map((option) => ({
        ...option,
        disabled: PERMISSION_TYPE_LEVEL[option.value] >= childMinLevel,
      })),
    [childMinLevel],
  );

  const typeLocked = childMinLevel !== Number.POSITIVE_INFINITY;

  // 切换类型后，原来选的父级可能不再合法，直接清空避免提交出脏层级
  useEffect(() => {
    const current = form.getFieldValue("parent_id");
    if (current && !parentOptions.some((option) => option.value === current)) {
      form.setFieldValue("parent_id", undefined);
    }
  }, [form, parentOptions]);

  const parentRequired = selectedType !== "module";

  const handleSave = async () => {
    let values: PermissionFormValues;
    try {
      values = await form.validateFields();
    } catch {
      return; // 校验失败交给表单内联提示
    }
    await onSubmit(values);
  };

  return (
    <div className="perm-drawer-body">
      <div className="perm-drawer-head">
        <span className={`ptag ptag--${node?.type ?? selectedType}`}>
          {PERMISSION_TYPE_LABEL[node?.type ?? selectedType]}
        </span>
        <div>
          <div className="role-drawer-name">{node?.name ?? "新权限点"}</div>
          <div className="role-drawer-code">
            {node?.code ?? "填写名称与标识后保存"}
          </div>
        </div>
      </div>

      <Form<PermissionFormValues>
        form={form}
        layout="vertical"
        className="role-form"
        disabled={readonly}
        initialValues={{
          name: node?.name ?? "",
          code: node?.code ?? "",
          type: node?.type ?? "api",
          parent_id: parent?.id,
          description: node?.description ?? "",
        }}
      >
        <Form.Item
          label="权限名称"
          name="name"
          rules={[
            { required: true, message: "请输入权限名称" },
            { max: 20, message: "最多 20 个字符" },
          ]}
        >
          <Input placeholder="如：查看权限树" allowClear />
        </Form.Item>

        <Form.Item
          label="权限标识"
          name="code"
          normalize={(value: string) => value?.toLowerCase()}
          extra="形如 system:permission:view，小写字母开头，用冒号分隔层级"
          rules={[
            { required: true, message: "请输入权限标识" },
            {
              pattern: /^[a-z][a-z0-9:_-]*$/,
              message: "小写字母开头，仅可包含小写字母、数字、冒号、下划线、短横线",
            },
            { max: 48, message: "最多 48 个字符" },
          ]}
        >
          <Input placeholder="如：system:permission:view" allowClear />
        </Form.Item>

        <Form.Item
          label="类型"
          name="type"
          rules={[{ required: true, message: "请选择权限类型" }]}
          extra={
            typeLocked
              ? "该节点已有下级，只能保持子项层级更低的类型"
              : editing
                ? "改类型后请确认父级仍然合适"
                : undefined
          }
        >
          <Select options={typeOptions} placeholder="请选择类型" />
        </Form.Item>

        <Form.Item
          label="父级权限"
          name="parent_id"
          rules={
            parentRequired
              ? [{ required: true, message: "请选择父级权限" }]
              : []
          }
          extra={
            selectedType === "module"
              ? "模块是权限树的根，没有父级"
              : selectedType === "page"
                ? "页面需挂在某个模块下"
                : "接口权限可挂在模块或页面下"
          }
        >
          <Select
            allowClear
            showSearch
            optionFilterProp="label"
            placeholder={parentRequired ? "请选择父级权限" : "顶级（无父级）"}
            options={parentOptions}
            notFoundContent="没有可选的上级权限"
            disabled={selectedType === "module"}
          />
        </Form.Item>

        <Form.Item
          label="说明"
          name="description"
          rules={[{ max: 120, message: "最多 120 个字符" }]}
        >
          <Input.TextArea
            placeholder="简要说明这个权限点的作用"
            rows={3}
            showCount={!readonly}
            maxLength={120}
          />
        </Form.Item>
      </Form>

      {editing && node?.children?.length ? (
        <div className="perm-drawer-tip">
          该权限下还有 {node.children.length} 个子项，修改父级时它们会一起移动到新的位置。
        </div>
      ) : null}

      {readonly && (
        <dl className="perm-drawer-meta">
          <div>
            <dt>所属上级</dt>
            <dd>{parent?.name ?? "顶级（模块）"}</dd>
          </div>
          <div>
            <dt>下级权限</dt>
            <dd>
              {node?.children?.length
                ? `${node.children.length} 项`
                : "无子项"}
            </dd>
          </div>
        </dl>
      )}

      <div className="perm-drawer-actions">
        <Button onClick={onClose}>{readonly ? "关闭" : "取消"}</Button>
        {!readonly && (
          <Button type="primary" loading={saving} onClick={handleSave}>
            {SAVE_TEXT[mode]}
          </Button>
        )}
      </div>
    </div>
  );
}

interface PermissionDrawerProps {
  open: boolean;
  mode: PermissionDrawerMode;
  node?: PermissionNode;
  parent?: PermissionNode;
  nodes: PermissionNode[];
  saving: boolean;
  onClose: () => void;
  onSubmit: (values: PermissionFormValues) => Promise<void>;
}

export default function PermissionDrawer({
  open,
  mode,
  node,
  parent,
  nodes,
  saving,
  onClose,
  onSubmit,
}: PermissionDrawerProps) {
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
      width={narrow ? "100%" : 480}
      destroyOnHidden
      className="role-drawer"
      styles={{ body: { padding: 0 } }}
    >
      {open && (
        <PermissionFields
          key={`${mode}-${node?.id ?? "new"}`}
          mode={mode}
          node={node}
          parent={parent}
          nodes={nodes}
          saving={saving}
          onClose={onClose}
          onSubmit={onSubmit}
        />
      )}
    </Drawer>
  );
}
