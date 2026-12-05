import { Button, Popconfirm, Tag, Tooltip } from "antd";
import type { TableProps } from "antd";
import type { BlogItem } from "@/services/apis/blog";
import { excerptOf, formatShortDate } from "../blogUtils";

interface ColumnHandlers {
  /** 标签 id → 名称，缺失时退化成 #id */
  tagNameOf: (id: number) => string;
  /** 窄屏时收窄标题列，否则 390px 下要横向滚很远 */
  compact?: boolean;
  onPreview: (record: BlogItem) => void;
  onEdit: (record: BlogItem) => void;
  onDelete: (record: BlogItem) => void;
}

export const getColumns = ({
  tagNameOf,
  compact = false,
  onPreview,
  onEdit,
  onDelete,
}: ColumnHandlers): TableProps<BlogItem>["columns"] => [
  {
    title: "标题",
    dataIndex: "title",
    key: "title",
    width: compact ? 180 : 320,
    render: (_: unknown, record) => {
      const excerpt = excerptOf(record);
      return (
        <div className="blog-cell-main">
          <button
            type="button"
            className="blog-title-link"
            onClick={() => onPreview(record)}
            title={record.title}
          >
            {record.title || "未命名文章"}
          </button>
          <span className="blog-excerpt-row">
            {/* 窄屏隐藏了状态列，用一个小圆点把状态补回来 */}
            {compact && (
              <i
                className={
                  record.is_published ? "blog-dot blog-dot--live" : "blog-dot"
                }
                title={record.is_published ? "已发布" : "草稿"}
              />
            )}
            <span className="blog-excerpt" title={excerpt || undefined}>
              {excerpt || "尚未填写摘要"}
            </span>
          </span>
        </div>
      );
    },
  },
  {
    title: "标签",
    dataIndex: "tags",
    key: "tags",
    width: 200,
    responsive: ["md"],
    render: (tags: number[] | null) => {
      if (!tags?.length) return <span className="blog-muted">无标签</span>;
      // 只展示前 3 个，避免把行高撑开
      const shown = tags.slice(0, 3);
      const rest = tags.length - shown.length;
      return (
        <div className="blog-tag-cell">
          {shown.map((id) => (
            <Tag key={id} className="blog-tag" bordered={false}>
              {tagNameOf(id)}
            </Tag>
          ))}
          {rest > 0 && (
            <Tooltip title={tags.slice(3).map(tagNameOf).join("、")}>
              <span className="blog-tag-more">+{rest}</span>
            </Tooltip>
          )}
        </div>
      );
    },
  },
  {
    title: "状态",
    dataIndex: "is_published",
    key: "is_published",
    width: 96,
    // 手机上状态用标题行的小圆点表达，不再占一整列
    responsive: ["sm"],
    render: (published: boolean) =>
      published ? (
        <span className="blog-status blog-status--live">
          <i className="blog-status-dot" />
          已发布
        </span>
      ) : (
        <span className="blog-status blog-status--draft">
          <i className="blog-status-dot" />
          草稿
        </span>
      ),
  },
  {
    title: "发布时间",
    dataIndex: "published_at",
    key: "published_at",
    width: 130,
    responsive: ["lg"],
    render: (value: string | null) =>
      value ? (
        <span className="blog-time">{formatShortDate(value)}</span>
      ) : (
        <span className="blog-muted">未发布</span>
      ),
  },
  {
    title: "更新时间",
    dataIndex: "updated_at",
    key: "updated_at",
    width: 130,
    responsive: ["xl"],
    render: (value: string | null) =>
      value ? (
        <span className="blog-time">{formatShortDate(value)}</span>
      ) : (
        <span className="blog-muted">/</span>
      ),
  },
  {
    title: "操作",
    key: "action",
    width: 148,
    fixed: "right",
    render: (_: unknown, record) => (
      <div className="blog-row-actions">
        <Button type="link" size="small" onClick={() => onPreview(record)}>
          查看
        </Button>
        <Button type="link" size="small" onClick={() => onEdit(record)}>
          编辑
        </Button>
        <Popconfirm
          title="删除博客"
          description={`确认删除「${record.title}」吗？删除后无法恢复。`}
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
