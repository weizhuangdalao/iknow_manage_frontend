import { Button, Drawer, Tag } from "antd";
import { EditOutlined } from "@ant-design/icons";
import type { BlogItem } from "@/services/apis/blog";
import {
  formatDateTime,
  isRichTextEmpty,
  normalizeRichText,
  sanitizeHtml,
} from "../blogUtils";

interface BlogPreviewDrawerProps {
  open: boolean;
  blog: BlogItem | null;
  tagNameOf: (id: number) => string;
  onClose: () => void;
  onEdit: (record: BlogItem) => void;
}

const BlogPreviewDrawer = ({
  open,
  blog,
  tagNameOf,
  onClose,
  onEdit,
}: BlogPreviewDrawerProps) => {
  // 预览直接渲染富文本；纯文本历史数据会被 normalizeRichText 包成段落
  const contentHtml = blog ? sanitizeHtml(normalizeRichText(blog.content)) : "";
  const hasContent = !isRichTextEmpty(contentHtml);

  return (
    <Drawer
      className="blog-preview"
      title="文章预览"
      open={open}
      onClose={onClose}
      width={640}
      styles={{ body: { padding: "20px 24px 28px" } }}
      footer={
        <div className="blog-preview-footer">
          <Button onClick={onClose}>关闭</Button>
          <Button
            type="primary"
            icon={<EditOutlined />}
            disabled={!blog}
            onClick={() => blog && onEdit(blog)}
          >
            去编辑
          </Button>
        </div>
      }
    >
      {blog && (
        <article className="blog-preview-body">
          <h1 className="blog-preview-title">{blog.title}</h1>

          <div className="blog-preview-meta">
            <span
              className={
                blog.is_published
                  ? "blog-status blog-status--live"
                  : "blog-status blog-status--draft"
              }
            >
              <i className="blog-status-dot" />
              {blog.is_published ? "已发布" : "草稿"}
            </span>
            <span className="blog-preview-dot">·</span>
            <span>
              {blog.is_published && blog.published_at
                ? `发布于 ${formatDateTime(blog.published_at)}`
                : `更新于 ${formatDateTime(blog.updated_at)}`}
            </span>
          </div>

          {blog.tags?.length ? (
            <div className="blog-preview-tags">
              {blog.tags.map((id) => (
                <Tag key={id} className="blog-tag" bordered={false}>
                  {tagNameOf(id)}
                </Tag>
              ))}
            </div>
          ) : null}

          {blog.summary?.trim() && (
            <p className="blog-preview-summary">{blog.summary}</p>
          )}

          <div className="blog-preview-content">
            {hasContent ? (
              <div dangerouslySetInnerHTML={{ __html: contentHtml }} />
            ) : (
              <span className="blog-muted">这篇文章还没有正文</span>
            )}
          </div>
        </article>
      )}
    </Drawer>
  );
};

export default BlogPreviewDrawer;
