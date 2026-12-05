import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Button, Grid, Input, Table, message } from "antd";
import {
  PlusOutlined,
  ReloadOutlined,
  SearchOutlined,
  TagsOutlined,
} from "@ant-design/icons";
import { debounce } from "lodash";
import { TagService } from "@/services";
import type { TagItem, TagPayload } from "@/services/apis/tag";
import { getColumns } from "./model";
import TagModal from "./TagModal";
import "./Tag.css";

const PAGE_SIZE = 10;

/** 后端错误是 problem+json，中文提示在 detail 里 */
function pickError(error: unknown, fallback: string) {
  const detail = (error as { response?: { data?: { detail?: string } } })
    ?.response?.data?.detail;
  if (typeof detail === "string" && detail.trim()) return detail;
  if (error instanceof Error && error.message) return error.message;
  return fallback;
}

const TagList = () => {
  const [messageApi, contextHolder] = message.useMessage();
  const screens = Grid.useBreakpoint();

  const [dataSource, setDataSource] = useState<TagItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [keyword, setKeyword] = useState("");
  const [pagination, setPagination] = useState({
    current: 1,
    pageSize: PAGE_SIZE,
    total: 0,
  });

  const [modal, setModal] = useState<{
    open: boolean;
    mode: "create" | "edit";
    tag: TagItem | null;
  }>({ open: false, mode: "create", tag: null });
  const [saving, setSaving] = useState(false);

  const fetchData = useCallback(
    async (opts: { page?: number; keyword?: string } = {}) => {
      const page = opts.page ?? 1;
      const kw = (opts.keyword ?? "").trim();
      setLoading(true);
      try {
        const res = await TagService.getTagList({
          page,
          page_size: PAGE_SIZE,
          // 后端 TagSearch 的 title 最小长度为 1，空串会 422；无关键词时直接不传
          ...(kw ? { title: kw } : {}),
        });
        if (res.code === 200) {
          setDataSource(res.data?.list ?? []);
          setPagination((prev) => ({
            ...prev,
            current: res.data?.page ?? page,
            pageSize: res.data?.page_size ?? PAGE_SIZE,
            total: res.data?.total ?? 0,
          }));
        } else {
          messageApi.error(res.message || "加载标签列表失败");
        }
      } catch (error) {
        messageApi.error(pickError(error, "加载标签列表失败"));
      } finally {
        setLoading(false);
      }
    },
    [messageApi],
  );

  useEffect(() => {
    void fetchData();
  }, [fetchData]);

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

  const handleRefresh = () => {
    searchRef.current.cancel();
    setKeyword("");
    setPagination((prev) => ({ ...prev, current: 1 }));
    void fetchData({ page: 1, keyword: "" });
  };

  const handleDelete = async (record: TagItem) => {
    try {
      await TagService.deleteTag(record.id);
      messageApi.success("标签已删除");
      // 删掉当前页最后一条时回退一页，避免停在空列表
      const nextPage =
        dataSource.length === 1 && pagination.current > 1
          ? pagination.current - 1
          : pagination.current;
      void fetchData({ page: nextPage, keyword });
    } catch (error) {
      messageApi.error(pickError(error, "删除失败，请稍后重试"));
    }
  };

  const openCreate = () =>
    setModal({ open: true, mode: "create", tag: null });

  const openEdit = (record: TagItem) =>
    setModal({ open: true, mode: "edit", tag: record });

  const handleSubmit = async (values: TagPayload) => {
    const { mode, tag } = modal;
    setSaving(true);
    try {
      const res =
        mode === "edit" && tag
          ? await TagService.updateTag(tag.id, values)
          : await TagService.createTag(values);
      if (res.code === 200) {
        messageApi.success(mode === "edit" ? "标签已更新" : "标签已创建");
        setModal((prev) => ({ ...prev, open: false }));
        void fetchData({
          page: mode === "edit" ? pagination.current : 1,
          keyword,
        });
      } else {
        messageApi.error(res.message || "保存失败");
      }
    } catch (error) {
      // 标题重复时后端返回 409，这里直接把它的中文提示透出来
      messageApi.error(pickError(error, "保存失败，请稍后重试"));
    } finally {
      setSaving(false);
    }
  };

  const columns = useMemo(
    () => getColumns({ onEdit: openEdit, onDelete: handleDelete }),
    // openEdit / handleDelete 只读最新渲染里的状态，无需进依赖
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [dataSource, pagination.current, keyword],
  );

  // 窄屏隐藏了副标题、描述与时间列，横向占位宽度跟着收，避免列被挤扁
  const scrollX = screens.lg ? 960 : screens.md ? 800 : 316;

  return (
    <div className="tag-page">
      {contextHolder}

      <div className="tag-toolbar">
        <Input
          className="tag-search"
          allowClear
          prefix={<SearchOutlined />}
          placeholder="搜索标签名"
          aria-label="搜索标签名"
          value={keyword}
          onChange={(e) => handleKeywordChange(e.target.value)}
        />
        <div className="tag-toolbar-group">
          <span className="tag-total">共 {pagination.total} 个标签</span>
          <Button icon={<ReloadOutlined />} onClick={handleRefresh}>
            刷新
          </Button>
          <Button type="primary" icon={<PlusOutlined />} onClick={openCreate}>
            新增标签
          </Button>
        </div>
      </div>

      <Table<TagItem>
        columns={columns}
        dataSource={dataSource}
        rowKey="id"
        loading={loading}
        size="middle"
        scroll={{ x: scrollX }}
        locale={{
          emptyText: (
            <div className="tag-empty">
              <TagsOutlined className="tag-empty-icon" />
              <p className="tag-empty-title">
                {keyword ? `没有匹配「${keyword}」的标签` : "还没有任何标签"}
              </p>
              <p className="tag-empty-hint">
                {keyword ? "换个关键词试试，或清空搜索查看全部" : "标签用于给文章归类，先创建第一个吧"}
              </p>
              {!keyword && (
                <Button type="primary" size="small" onClick={openCreate}>
                  新增标签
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
          onChange: (page) => void fetchData({ page, keyword }),
        }}
      />

      <TagModal
        open={modal.open}
        mode={modal.mode}
        tag={modal.tag}
        saving={saving}
        onCancel={() => setModal((prev) => ({ ...prev, open: false }))}
        onSubmit={handleSubmit}
      />
    </div>
  );
};

export default TagList;
