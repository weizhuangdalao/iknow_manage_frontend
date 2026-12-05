import { Button, Popconfirm, Tooltip } from "antd";
import type { TableProps } from "antd";
import type { TagItem } from "@/services/apis/tag";

interface ColumnHandlers {
  onEdit: (record: TagItem) => void;
  onDelete: (record: TagItem) => void;
}

const fallback = (text?: string | null) => text || "/";

export const getColumns = ({
  onEdit,
  onDelete,
}: ColumnHandlers): TableProps<TagItem>["columns"] => [
  {
    title: "ID",
    dataIndex: "id",
    key: "id",
    width: 64,
    // 手机上 ID 信息价值低，优先把宽度留给标签名与操作
    responsive: ["sm"],
  },
  {
    title: "标签名",
    dataIndex: "title",
    key: "title",
    width: 180,
    render: (text: string) => (
      <span className="tag-chip" title={text}>
        {text}
      </span>
    ),
  },
  {
    title: "副标题",
    dataIndex: "sub_title",
    key: "sub_title",
    width: 160,
    ellipsis: true,
    responsive: ["md"],
    render: (text: string | null) => fallback(text),
  },
  {
    title: "描述",
    dataIndex: "description",
    key: "description",
    width: 260,
    responsive: ["md"],
    render: (text: string | null) =>
      text ? (
        <Tooltip title={text} placement="topLeft">
          <span className="tag-desc">{text}</span>
        </Tooltip>
      ) : (
        <span className="tag-desc tag-desc--empty">未填写</span>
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
    width: 136,
    fixed: "right",
    render: (_: unknown, record: TagItem) => (
      <div className="sys-row-actions">
        <Button type="link" size="small" onClick={() => onEdit(record)}>
          编辑
        </Button>
        <Popconfirm
          title="删除标签"
          description={`确认删除「${record.title}」吗？关联的文章标签会一并解除。`}
          okText="删除"
          cancelText="取消"
          okButtonProps={{ danger: true }}
          onConfirm={() => onDelete(record)}
        >
          <Button type="link" size="small" danger>
            删除
          </Button>
        </Popconfirm>
      </div>
    ),
  },
];
