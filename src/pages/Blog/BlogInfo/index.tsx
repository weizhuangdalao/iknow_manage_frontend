import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Button,
  Form,
  Input,
  Select,
  Skeleton,
  Switch,
  message,
} from "antd";
import {
  ArrowLeftOutlined,
  CheckCircleOutlined,
  EyeOutlined,
  SaveOutlined,
} from "@ant-design/icons";
import { useNavigate, useParams } from "react-router";
import { BlogService, TagService } from "@/services";
import type { BlogItem, BlogPayload } from "@/services/apis/blog";
import type { TagItem } from "@/services/apis/tag";
import MyEditor from "@/components/WangEditor";
import {
  formatDateTime,
  isRichTextEmpty,
  normalizeRichText,
  richTextLength,
} from "../blogUtils";
import "./BlogEditor.css";

interface BlogFormValues {
  title: string;
  summary?: string;
  content: string;
  is_published: boolean;
  tags: number[];
}

interface ContentEditorProps {
  value?: string;
  onChange?: (value: string) => void;
}

/**
 * 把 MyEditor 接进 antd Form.Item 的受控协议（value/onChange）。
 * 放在组件外部定义，避免每次父组件渲染都变成新组件类型导致编辑器重建。
 */
const ContentEditor = ({ value, onChange }: ContentEditorProps) => (
  <MyEditor
    className="blog-content-editor"
    html={value ?? ""}
    setHtml={(html) => {
      // 编辑器初始化 / 回填时也会触发 onChange（空内容常被规整成 <p><br></p>），
      // 没有实质变化就不用回写，否则空文章一进页面就弹「请写点正文再保存」
      if (html === (value ?? "")) return;
      if (isRichTextEmpty(html) && isRichTextEmpty(value)) return;
      onChange?.(html);
    }}
    placeholder="开始写正文…"
  />
);

const DEFAULT_VALUES: BlogFormValues = {
  title: "",
  summary: "",
  content: "",
  is_published: false,
  tags: [],
};

function pickError(error: unknown, fallback: string) {
  const detail = (error as { response?: { data?: { detail?: string } } })
    ?.response?.data?.detail;
  if (typeof detail === "string" && detail.trim()) return detail;
  if (error instanceof Error && error.message) return error.message;
  return fallback;
}

const BlogInfo = () => {
  const [form] = Form.useForm<BlogFormValues>();
  const [messageApi, contextHolder] = message.useMessage();
  const navigate = useNavigate();
  const { id } = useParams<{ id?: string }>();

  const isEdit = Boolean(id);
  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);
  const [detail, setDetail] = useState<BlogItem | null>(null);
  const [tags, setTags] = useState<TagItem[]>([]);
  const [tagsLoading, setTagsLoading] = useState(false);

  const published = Form.useWatch("is_published", form) ?? false;
  const content = Form.useWatch("content", form) ?? "";
  const title = Form.useWatch("title", form) ?? "";

  const loadTags = useCallback(async () => {
    setTagsLoading(true);
    try {
      const res = await TagService.getTagList({ page: 1, page_size: 200 });
      if (res.code === 200) setTags(res.data?.list ?? []);
    } catch {
      // 标签加载失败不影响写作，只是选不了标签
    } finally {
      setTagsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadTags();
  }, [loadTags]);

  useEffect(() => {
    if (!id) {
      form.setFieldsValue(DEFAULT_VALUES);
      setLoading(false);
      return;
    }
    let alive = true;
    const load = async () => {
      setLoading(true);
      try {
        const res = await BlogService.getBlogDetail(id);
        if (!alive) return;
        if (res.code === 200 && res.data) {
          const data = res.data;
          setDetail(data);
          form.setFieldsValue({
            title: data.title ?? "",
            summary: data.summary ?? "",
            // 正文就是 WangEditor 的 HTML，直接回填；历史纯文本会被包成段落
            content: normalizeRichText(data.content),
            is_published: Boolean(data.is_published),
            tags: data.tags ?? [],
          });
        } else {
          messageApi.error(res.message || "加载文章失败");
        }
      } catch (error) {
        if (alive) messageApi.error(pickError(error, "加载文章失败"));
      } finally {
        if (alive) setLoading(false);
      }
    };
    void load();
    return () => {
      alive = false;
    };
  }, [id, form, messageApi]);

  const submit = async (values: BlogFormValues, publish?: boolean) => {
    const nextPublished = publish ?? values.is_published;
    const payload: BlogPayload = {
      title: values.title.trim(),
      // 后端 summary 是 Field(ge=1)，空字符串会 422，所以空值要传 null
      summary: values.summary?.trim() || null,
      content: values.content.trim(),
      // 保留原有 type，避免 PATCH 时被清空
      type: detail?.type ?? null,
      is_published: nextPublished,
      tags: values.tags ?? [],
    };

    setSaving(true);
    try {
      const res = isEdit
        ? await BlogService.updateBlog(id as string, payload)
        : await BlogService.addBlog(payload);
      if (res.code === 200) {
        messageApi.success(
          nextPublished ? "文章已发布" : isEdit ? "已保存" : "草稿已保存",
        );
        navigate("/blog/blogList", { replace: true });
      } else {
        messageApi.error(res.message || "保存失败");
      }
    } catch (error) {
      messageApi.error(pickError(error, "保存失败，请稍后重试"));
    } finally {
      setSaving(false);
    }
  };

  // 「发布并保存」：先补一个 is_published=true 再走同一套校验
  const handlePublish = async () => {
    try {
      const values = await form.validateFields();
      if (published) {
        await submit(values);
        return;
      }
      const next = { ...values, is_published: true };
      form.setFieldsValue({ is_published: true });
      await submit(next, true);
    } catch {
      // 校验失败时 antd 已在字段下方给出提示
    }
  };

  const tagOptions = useMemo(
    () => tags.map((tag) => ({ label: tag.title, value: tag.id })),
    [tags],
  );

  const wordCount = richTextLength(content);

  return (
    <div className="blog-editor">
      {contextHolder}

      <div className="blog-editor-head">
        <Button
          type="text"
          className="blog-back"
          icon={<ArrowLeftOutlined />}
          onClick={() => navigate("/blog/blogList")}
        >
          返回列表
        </Button>

        <div className="blog-editor-head-right">
          <span className="blog-editor-state">
            {published ? (
              <>
                <CheckCircleOutlined /> 发布后立即可见
              </>
            ) : (
              <>当前为草稿</>
            )}
          </span>
          <Button
            icon={<SaveOutlined />}
            loading={saving}
            onClick={() => form.submit()}
          >
            保存
          </Button>
          <Button
            type="primary"
            icon={<EyeOutlined />}
            loading={saving}
            onClick={handlePublish}
          >
            {published ? "保存并更新" : "发布文章"}
          </Button>
        </div>
      </div>

      {loading ? (
        <div className="blog-editor-loading">
          <Skeleton active paragraph={{ rows: 12 }} />
        </div>
      ) : (
        <Form<BlogFormValues>
          form={form}
          layout="vertical"
          initialValues={DEFAULT_VALUES}
          requiredMark={false}
          onFinish={(values) => void submit(values)}
          className="blog-editor-form"
        >
          <div className="blog-editor-grid">
            <section className="blog-paper">
              <Form.Item
                name="title"
                rules={[
                  { required: true, whitespace: true, message: "请输入文章标题" },
                  { max: 255, message: "标题不能超过 255 个字符" },
                ]}
              >
                <Input
                  className="blog-title-input"
                  variant="borderless"
                  placeholder="输入文章标题…"
                  maxLength={255}
                  autoFocus={!isEdit}
                />
              </Form.Item>

              <Form.Item
                name="summary"
                className="blog-summary-item"
                rules={[{ max: 255, message: "摘要不能超过 255 个字符" }]}
              >
                <Input.TextArea
                  className="blog-summary-input"
                  variant="borderless"
                  placeholder="一句话摘要（选填）—— 会显示在列表与分享卡片里"
                  autoSize={{ minRows: 1, maxRows: 3 }}
                  maxLength={255}
                  showCount
                />
              </Form.Item>

              <div className="blog-paper-divider" />

              <Form.Item
                name="content"
                rules={[
                  {
                    validator: (_, value: string) =>
                      isRichTextEmpty(value)
                        ? Promise.reject(new Error("请写点正文再保存"))
                        : Promise.resolve(),
                  },
                ]}
                className="blog-content-item"
                extra="支持标题、加粗、列表、图片、代码块等富文本格式，保存时会以 HTML 存储"
              >
                <ContentEditor />
              </Form.Item>

              <div className="blog-paper-foot">
                <span>{wordCount} 字</span>
                <span className="blog-paper-foot-tip">
                  {title.trim() ? "标题已填写" : "还没有标题"}
                </span>
              </div>
            </section>

            <aside className="blog-side">
              <div className="blog-side-card">
                <h3 className="blog-side-title">发布设置</h3>

                <Form.Item
                  name="is_published"
                  label="状态"
                  valuePropName="checked"
                  extra="草稿只有你自己能看到，发布后才会出现在列表的「已发布」里"
                >
                  <Switch checkedChildren="已发布" unCheckedChildren="草稿" />
                </Form.Item>

                <Form.Item
                  name="tags"
                  label="标签"
                  extra={
                    tags.length === 0 && !tagsLoading
                      ? "还没有标签，可以先去「博客标签」创建"
                      : undefined
                  }
                >
                  <Select
                    mode="multiple"
                    allowClear
                    loading={tagsLoading}
                    placeholder="选择标签（可多选）"
                    options={tagOptions}
                    optionFilterProp="label"
                  />
                </Form.Item>

                {detail && (
                  <div className="blog-side-meta">
                    <span>创建于 {formatDateTime(detail.created_at)}</span>
                    <span>更新于 {formatDateTime(detail.updated_at)}</span>
                  </div>
                )}
              </div>

              <div className="blog-side-card blog-side-card--hint">
                <h3 className="blog-side-title">写作提示</h3>
                <ul className="blog-side-list">
                  <li>标题控制在 30 字内，列表里更好读</li>
                  <li>摘要会出现在列表第二行，不填就用正文开头</li>
                  <li>标签选 2–3 个即可，太多反而不利于检索</li>
                </ul>
              </div>
            </aside>
          </div>
        </Form>
      )}
    </div>
  );
};

export default BlogInfo;
