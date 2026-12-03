import { Button, Popconfirm, Tag, Tooltip } from "antd";
import type { TableProps } from "antd";
import type { RoleItem } from "@/services/apis/role";

export interface RoleColumnHandlers {
  /** 把权限 id 汇总成所属模块名，用于「权限范围」列 */
  moduleNamesOf: (permissionIds: number[]) => string[];
  onView: (record: RoleItem) => void;
  onEdit: (record: RoleItem) => void;
  onDelete: (record: RoleItem) => void;
}

export const getColumns = (
  handlers: RoleColumnHandlers,
): TableProps<RoleItem>["columns"] => [
  {
    title: "角色",
    dataIndex: "name",
    key: "name",
    width: 220,
    render: (_: unknown, record: RoleItem) => (
      <div className="role-cell">
        <span className="role-avatar" aria-hidden="true">
          {record.name.slice(0, 1)}
        </span>
        <span className="role-cell-text">
          <span className="role-name">{record.name}</span>
          <br />
          <span className="role-code">{record.code}</span>
        </span>
      </div>
    ),
  },
  {
    title: "权限范围",
    dataIndex: "permission_ids",
    key: "permission_ids",
    width: 250,
    render: (ids: number[] | undefined, record: RoleItem) => {
      const modules = handlers.moduleNamesOf(ids ?? []);
      if (!modules.length) {
        return <Tag className="tag-soft tag-soft--muted">未分配</Tag>;
      }
      const visible = modules.slice(0, 2);
      return (
        <div className="perm-scope">
          <span className="perm-scope-tags">
            {visible.map((name) => (
              <Tag key={name} className="tag-soft">
                {name}
              </Tag>
            ))}
            {modules.length > visible.length && (
              <Tooltip title={modules.join("、")}>
                <Tag className="tag-soft tag-soft--muted">
                  +{modules.length - visible.length}
                </Tag>
              </Tooltip>
            )}
          </span>
          <span className="perm-scope-count">
            共 {record.permission_ids?.length ?? 0} 项权限
          </span>
        </div>
      );
    },
  },
  {
    title: "描述",
    dataIndex: "description",
    key: "description",
    responsive: ["md"],
    ellipsis: { showTitle: false },
    render: (text: string | undefined) =>
      text ? (
        <Tooltip title={text} placement="topLeft">
          {text}
        </Tooltip>
      ) : (
        <span className="role-code">/</span>
      ),
  },
  {
    title: "状态",
    dataIndex: "is_active",
    key: "is_active",
    width: 90,
    render: (is_active: boolean) =>
      is_active ? (
        <Tag color="success">启用</Tag>
      ) : (
        <Tag color="default">停用</Tag>
      ),
  },
  {
    title: "更新时间",
    dataIndex: "updated_at",
    key: "updated_at",
    width: 150,
    responsive: ["md"],
    render: (text: string | undefined) =>
      text ? <span className="role-code">{text}</span> : "/",
  },
  {
    title: "创建时间",
    dataIndex: "created_at",
    key: "created_at",
    width: 150,
    responsive: ["md"],
    render: (text: string | undefined) =>
      text ? <span className="role-code">{text}</span> : "/",
  },
  {
    title: "操作",
    key: "action",
    width: 168,
    fixed: "right",
    render: (_: unknown, record: RoleItem) => (
      <>
        <Button type="link" size="small" onClick={() => handlers.onView(record)}>
          查看
        </Button>
        <Button type="link" size="small" onClick={() => handlers.onEdit(record)}>
          编辑
        </Button>
        <Popconfirm
          title="删除角色"
          description={`确认删除「${record.name}」吗？该操作不可恢复。`}
          okText="删除"
          cancelText="取消"
          okButtonProps={{ danger: true }}
          onConfirm={() => handlers.onDelete(record)}
        >
          <Button type="link" size="small" danger>
            删除
          </Button>
        </Popconfirm>
      </>
    ),
  },
];
