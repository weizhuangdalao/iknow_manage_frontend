import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Button, Grid, Input, Select, Table, message } from "antd";
import {
  FileTextOutlined,
  PlusOutlined,
  ReloadOutlined,
  SearchOutlined,
} from "@ant-design/icons";
import { debounce } from "lodash";
import { useNavigate } from "react-router";
import { BlogService, TagService } from "@/services";
import type { BlogItem } from "@/services/apis/blog";
import { getColumns } from "./model";
import BlogPreviewDrawer from "./BlogPreviewDrawer";
import {
  BLOG_PAGE_SIZE,
  PUBLISH_FILTERS,
  type PublishFilter,
} from "../blogUtils";
import "./Blog.css";

/** 后端错误是 problem+json，中文提示在 detail 里 */
function pickError(error: unknown, fallback: string) {
  const detail = (error as { response?: { data?: { detail?: string } } })
    ?.response?.data?.detail;
  if (typeof detail === "string" && detail.trim()) return detail;
  if (error instanceof Error && error.message) return error.message;
  return fallback;
}

const BlogList = () => {
  const [messageApi, contextHolder] = message.useMessage();
  const screens = Grid.useBreakpoint();
  const navigate = useNavigate();

  const [dataSource, setDataSource] = useState<BlogItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [keyword, setKeyword] = useState("");
  const [tagOptions, setTagOptions] = useState<{ label: string; value: number }[]>([]);
  const [selectedTags, setSelectedTags] = useState<number[]>([]);
  const [publishFilter, setPublishFilter] = useState<PublishFilter>("all");
  const [pagination, setPagination] = useState({
    current: 1,
    pageSize: BLOG_PAGE_SIZE,
    total: 0,
  });

  const [tagNames, setTagNames] = useState<Record<number, string>>({});
  const [preview, setPreview] = useState<BlogItem | null>(null);

  const fetchData = useCallback(
    async (
      opts: { page?: number; keyword?: string; filter?: PublishFilter; tags?: number[] } = {},
    ) => {
      const page = opts.page ?? 1;
      const kw = (opts.keyword ?? "").trim();
      const filter = opts.filter ?? "all";
      const tags = opts.tags ?? [];
      setLoading(true);
      try {
        const res = await BlogService.getBlogList({
          page,
          page_size: BLOG_PAGE_SIZE,
          // 空串会让后端做一次无效的 LIKE '%%'，无关键词时干脆不传
          ...(kw ? { title: kw } : {}),
          ...(filter === "all" ? {} : { is_published: filter === "published" }),
          ...(tags.length ? { tag_ids: tags } : {}),
        });
        if (res.code === 200) {
          setDataSource(res.data?.list ?? []);
          setPagination((prev) => ({
            ...prev,
            current: res.data?.page ?? page,
            pageSize: res.data?.page_size ?? BLOG_PAGE_SIZE,
            total: res.data?.total ?? 0,
          }));
        } else {
          messageApi.error(res.message || "加载博客列表失败");
        }
      } catch (error) {
        messageApi.error(pickError(error, "加载博客列表失败"));
      } finally {
        setLoading(false);
      }
    },
    [messageApi],
  );

  // 标签一次拉全量，用于把 tags 里的 id 还原成名字
  const fetchTags = useCallback(async () => {
    try {
      const res = await TagService.getAllTags();
      if (res.code === 200) {
        const map: Record<number, string> = {};
        (res.data ?? []).forEach((tag) => {
          map[tag.id] = tag.title;
        });
        setTagNames(map);
        setTagOptions((res.data ?? []).map(item => ({ label: item.title, value: item.id })));
      }
    } catch {
      // 标签拉取失败不影响列表主流程，退化成 #id
    }
  }, []);

  useEffect(() => {
    void fetchData();
    void fetchTags();
  }, [fetchData, fetchTags]);

  const tagNameOf = useCallback(
    (id: number) => tagNames[id] ?? `#${id}`,
    [tagNames],
  );

  // 输入即搜，防抖 400ms，避免每个字符打一次请求
  const searchRef = useRef(
    debounce((value: string) => {
      void fetchData({ page: 1, keyword: value });
    }, 400),
  );
  useEffect(() => () => searchRef.current.cancel(), []);

  const handleKeywordChange = (value: string) => {
    setKeyword(value);
    searchRef.current(value);
  };

  const handleFilterChange = (value: PublishFilter) => {
    setPublishFilter(value);
    void fetchData({ page: 1, keyword, filter: value, tags: selectedTags });
  };
  const handleTagChange = (value: number[]) => {
    setSelectedTags(value);
    void fetchData({ page: 1, keyword, filter: publishFilter, tags: value });
  };

  const handleRefresh = () => {
    searchRef.current.cancel();
    setKeyword("");
    setPublishFilter("all");
    setPagination((prev) => ({ ...prev, current: 1 }));
    void fetchData({ page: 1, keyword: "", filter: "all" });
    void fetchTags();
  };

  const handleDelete = async (record: BlogItem) => {
    try {
      await BlogService.deleteBlog(record.id);
      messageApi.success("博客已删除");
      if (preview?.id === record.id) setPreview(null);
      // 删掉当前页最后一条时回退一页，避免停在空列表
      const nextPage =
        dataSource.length === 1 && pagination.current > 1
          ? pagination.current - 1
          : pagination.current;
      void fetchData({ page: nextPage, keyword, filter: publishFilter });
    } catch (error) {
      messageApi.error(pickError(error, "删除失败，请稍后重试"));
    }
  };

  const columns = useMemo(
    () =>
      getColumns({
        tagNameOf,
        compact: !screens.md,
        onPreview: setPreview,
        onEdit: (record) => navigate(`/blog/blogInfo/${record.id}`),
        onDelete: handleDelete,
      }),
    // 处理器只读最新渲染里的状态，无需进依赖
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [tagNameOf, screens.md, dataSource, pagination.current, keyword, publishFilter, preview],
  );

  // 窄屏隐藏了标签、状态与时间列，只剩标题和操作，直接自适应容器即可；
  // 宽屏按列宽和撑开，避免列被内容挤变形
  const scrollX = screens.lg ? 1024 : 764;
  const filtered = keyword.trim() !== "" || publishFilter !== "all";

  return (
    <div className="blog-page">
      {contextHolder}

      <div className="blog-toolbar">
        <div className="blog-toolbar-left">
          <Input
            className="blog-search"
            allowClear
            prefix={<SearchOutlined />}
            placeholder="搜索文章标题"
            aria-label="搜索文章标题"
            value={keyword}
            onChange={(e) => handleKeywordChange(e.target.value)}
          />
          <Select
            className="blog-filter"
            mode="multiple"
            allowClear
            placeholder="选择标签"
            options={tagOptions}
            value={selectedTags}
            onChange={handleTagChange}
          />
          <Select<PublishFilter>
            className="blog-filter"
            value={publishFilter}
            options={PUBLISH_FILTERS.map((item) => ({
              label: item.label,
              value: item.value,
            }))}
            onChange={handleFilterChange}
            aria-label="按发布状态筛选"
          />
        </div>
        <div className="blog-toolbar-group">
          <span className="blog-total">共 {pagination.total} 篇文章</span>
          <Button icon={<ReloadOutlined />} onClick={handleRefresh}>
            刷新
          </Button>
          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={() => navigate("/blog/blogInfo")}
          >
            写文章
          </Button>
        </div>
      </div>

      <Table<BlogItem>
        columns={columns}
        dataSource={dataSource}
        rowKey="id"
        loading={loading}
        size="middle"
        // 固定布局：列宽严格按配置，长标题/摘要才会在自己的格子里省略，
        // 而不是把列撑宽顶到右侧固定列下面
        tableLayout="fixed"
        // 窄屏只有两列，用 100% 让它铺满容器，否则右侧会留一条空白
        scroll={screens.md ? { x: scrollX } : { x: "100%" }}
        locale={{
          emptyText: (
            <div className="blog-empty">
              <FileTextOutlined className="blog-empty-icon" />
              <p className="blog-empty-title">
                {filtered ? "没有符合条件的文章" : "还没有写过文章"}
              </p>
              <p className="blog-empty-hint">
                {filtered
                  ? "换个关键词或状态试试，也可以点「刷新」回到全部"
                  : "写点东西吧，草稿可以随时改，发布后才会对外可见"}
              </p>
              {!filtered && (
                <Button
                  type="primary"
                  size="small"
                  icon={<PlusOutlined />}
                  onClick={() => navigate("/blog/blogInfo")}
                >
                  写第一篇
                </Button>
              )}
            </div>
          ),
        }}
        pagination={{
          current: pagination.current,
          pageSize: pagination.pageSize,
          total: pagination.total,
          showSizeChanger: false,
          showTotal: (total) => `共 ${total} 条`,
          onChange: (page) =>
            void fetchData({ page, keyword, filter: publishFilter, tags: selectedTags }),
        }}
      />

      <BlogPreviewDrawer
        open={Boolean(preview)}
        blog={preview}
        tagNameOf={tagNameOf}
        onClose={() => setPreview(null)}
        onEdit={(record) => {
          setPreview(null);
          navigate(`/blog/blogInfo/${record.id}`);
        }}
      />
    </div>
  );
};

export default BlogList;
