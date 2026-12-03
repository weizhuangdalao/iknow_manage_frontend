import { Popconfirm, Button, Image, Tag } from "antd";
import type { TableProps } from "antd";
import type { UserItem } from "@/services/apis/account";

/** 表单值：与后端 UserCreate / UserUpdate 对齐，用 camelCase */
export interface AccountFormValues {
  id?: number;
  userName: string;
  password?: string;
  nickName?: string;
  email?: string;
  bio?: string;
  avatar?: string;
  /** 用户关联的角色 id，后端字段补齐后直接提交 */
  role_ids?: number[];
  is_active?: boolean;
}

interface ColumnHandlers {
  onView: (record: UserItem) => void;
  onEdit: (record: UserItem) => void;
  onDelete: (id: number) => void;
}

const fallback = (text?: string | null) => text || "/";

export const getColumns = ({
  onView,
  onEdit,
  onDelete,
}: ColumnHandlers): TableProps<UserItem>["columns"] => [
  {
    title: "ID",
    dataIndex: "id",
    key: "id",
    width: 64,
  },
  {
    title: "头像",
    dataIndex: "avatar",
    key: "avatar",
    width: 76,
    render: (_: unknown, record: UserItem) =>
      record.avatar ? (
        <Image
          className="acc-avatar-img"
          width={40}
          height={40}
          src={record.avatar}
          alt={`${record.user_name} 的头像`}
        />
      ) : (
        <span className="acc-avatar" aria-hidden="true">
          {record.user_name?.slice(0, 1).toUpperCase() || "?"}
        </span>
      ),
  },
  {
    title: "账户名",
    dataIndex: "user_name",
    key: "user_name",
    width: 150,
    render: (_: unknown, record: UserItem) => (
      <Button type="link" className="acc-name" onClick={() => onView(record)}>
        {record.user_name}
      </Button>
    ),
  },
  {
    title: "昵称",
    dataIndex: "nick_name",
    key: "nick_name",
    width: 120,
    render: (text: string | null) => fallback(text),
  },
  {
    title: "邮箱",
    dataIndex: "email",
    key: "email",
    width: 190,
    ellipsis: true,
    render: (text: string | null) => fallback(text),
  },
  {
    title: "状态",
    dataIndex: "is_active",
    key: "is_active",
    width: 88,
    render: (active: boolean | undefined) =>
      active === undefined ? (
        "/"
      ) : (
        <Tag color={active ? "success" : "default"}>
          {active ? "启用" : "停用"}
        </Tag>
      ),
  },
  {
    title: "创建时间",
    dataIndex: "created_at",
    key: "created_at",
    width: 160,
    responsive: ["lg"],
    ellipsis: true,
    render: (text: string | null) => fallback(text),
  },
  {
    title: "操作",
    key: "action",
    width: 172,
    fixed: "right",
    render: (_: unknown, record: UserItem) => (
      <div className="sys-row-actions">
        <Button type="link" size="small" onClick={() => onView(record)}>
          查看
        </Button>
        <Button type="link" size="small" onClick={() => onEdit(record)}>
          编辑
        </Button>
        <Popconfirm
          title="删除确认"
          description={`确认删除「${record.user_name}」吗？`}
          onConfirm={() => onDelete(record.id)}
          okText="确定"
          cancelText="取消"
          okButtonProps={{ danger: true }}
        >
          <Button type="link" size="small" danger>
            删除
          </Button>
        </Popconfirm>
      </div>
    ),
  },
];
