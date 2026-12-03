import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Button,
  Input,
  Popconfirm,
  Select,
  Table,
  Tag,
  message,
} from "antd";
import type { TableProps } from "antd";
import {
  DeleteOutlined,
  EditOutlined,
  EyeOutlined,
  PlusOutlined,
  ReloadOutlined,
  SearchOutlined,
} from "@ant-design/icons";
import { PermissionService } from "@/services";
import type {
  PermissionNode,
  PermissionPayload,
  PermissionType,
} from "@/services/apis/permission";
import {
  PERMISSION_TYPE_LABEL,
  PERMISSION_TYPES,
  collectIds,
  countPermission,
  findPermission,
  findPermissionPath,
} from "../permissionUtils";
import PermissionDrawer from "./PermissionDrawer";
import type {
  PermissionDrawerMode,
  PermissionFormValues,
} from "./PermissionDrawer";
import "../System.css";

type TypeFilter = "all" | PermissionType;

const TYPE_FILTER_OPTIONS: { value: TypeFilter; label: string }[] = [
  { value: "all", label: "全部类型" },
  ...PERMISSION_TYPES.map((type) => ({
    value: type as TypeFilter,
    label: PERMISSION_TYPE_LABEL[type],
  })),
];

const PermissionList = () => {
  const [messageApi, contextHolder] = message.useMessage();
  const [nodes, setNodes] = useState<PermissionNode[]>([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [keyword, setKeyword] = useState("");
  const [typeFilter, setTypeFilter] = useState<TypeFilter>("all");
  const [expanded, setExpanded] = useState<number[]>([]);
  const [narrow, setNarrow] = useState(
    () => typeof window !== "undefined" && window.innerWidth < 768,
  );
  const [drawer, setDrawer] = useState<{
    open: boolean;
    mode: PermissionDrawerMode;
    node?: PermissionNode;
    parent?: PermissionNode;
  }>({ open: false, mode: "create" });

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await PermissionService.getPermissionTree({});
      if (res.code === 200 && res.data?.length) {
        setNodes(res.data);
        return;
      }
    } catch {
      /* 请求失败时保持上一次的列表，错误提示交给全局拦截器 */
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchData();
  }, [fetchData]);

  useEffect(() => {
    const onResize = () => setNarrow(window.innerWidth < 768);
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  const stats = useMemo(() => countPermission(nodes), [nodes]);

  // 首次加载先把模块层展开，避免页面看起来只有三行；之后尊重用户的手动收起
  const expandedOnce = useRef(false);
  useEffect(() => {
    if (expandedOnce.current || !nodes.length) return;
    expandedOnce.current = true;
    setExpanded(nodes.map((node) => node.id));
  }, [nodes]);

  const expandableIds = useMemo(() => collectIds(nodes, false), [nodes]);
  const allExpanded =
    expandableIds.length > 0 &&
    expandableIds.every((id) => expanded.includes(id));

  const parentOf = useCallback(
    (id: number): PermissionNode | undefined => {
      const path = findPermissionPath(nodes, id);
      return path.length > 1 ? path[path.length - 2] : undefined;
    },
    [nodes],
  );

  const handleSubmit = async (values: PermissionFormValues) => {
    const payload: PermissionPayload = {
      name: values.name.trim(),
      code: values.code.trim(),
      type: values.type,
      parent_id: values.type === "module" ? null : (values.parent_id ?? null),
      description: values.description?.trim() || undefined,
    };
    const editing = drawer.mode === "edit" ? drawer.node : undefined;

    setSaving(true);
    try {
      if (editing) {
        const res = await PermissionService.updatePermission(
          editing.id,
          payload,
        );
        if (res.code !== 200) throw new Error(res.message || "保存失败");
        messageApi.success(res.message || "权限已更新");
        await fetchData();
      } else {
        const res = await PermissionService.createPermission(payload);
        if (res.code !== 200) throw new Error(res.message || "创建失败");
        messageApi.success(res.message || "权限已创建");
        await fetchData();
      }
      setDrawer({ open: false, mode: "create" });
    } catch (error) {
      messageApi.error(
        error instanceof Error ? error.message : "保存失败，请稍后重试",
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (node: PermissionNode) => {
    try {

      const res = await PermissionService.deletePermission(node.id);
      if (res.code !== 200) throw new Error(res.message || "删除失败");
      messageApi.success(res.message || "权限已删除");
      await fetchData();
    } catch (error) {
      messageApi.error(
        error instanceof Error ? error.message : "删除失败，请稍后重试",
      );
    }
  };

  const columns: TableProps<PermissionNode>["columns"] = [
    {
      title: "权限名称",
      dataIndex: "name",
      key: "name",
      width: 260,
      render: (text: string) => <span className="perm-name">{text}</span>,
    },
    {
      title: "标识",
      dataIndex: "code",
      key: "code",
      width: 250,
      render: (code: string) => <code className="perm-code">{code}</code>,
    },
    {
      title: "类型",
      dataIndex: "type",
      key: "type",
      width: 100,
      render: (type: PermissionType) => (
        <Tag className={`ptag ptag--${type}`}>{PERMISSION_TYPE_LABEL[type]}</Tag>
      ),
    },
    {
      title: "子项",
      key: "children",
      width: 88,
      responsive: ["md"],
      render: (_: unknown, record: PermissionNode) =>
        record.children?.length ? (
          <span className="role-code">{record.children.length} 项</span>
        ) : (
          <span className="role-code">/</span>
        ),
    },
    {
      title: "说明",
      dataIndex: "description",
      key: "description",
      responsive: ["lg"],
      ellipsis: true,
      render: (text: string | undefined) => text || "/",
    },
    {
      title: "操作",
      key: "action",
      width: 196,
      fixed: narrow ? undefined : ("right" as const),
      render: (_: unknown, record: PermissionNode) => {
        // 类型筛选会裁掉 children，操作前取回完整节点，查看/编辑才拿得到子项
        const full = findPermission(nodes, record.id) ?? record;
        return (
          <div className="sys-row-actions">
            <Button
              type="link"
              size="small"
              icon={<EyeOutlined />}
              onClick={() =>
                setDrawer({
                  open: true,
                  mode: "view",
                  node: full,
                  parent: parentOf(record.id),
                })
              }
            >
              查看
            </Button>
            <Button
              type="link"
              size="small"
              icon={<EditOutlined />}
              onClick={() =>
                setDrawer({
                  open: true,
                  mode: "edit",
                  node: full,
                  parent: parentOf(record.id),
                })
              }
            >
              编辑
            </Button>
            <Popconfirm
              title="删除权限"
              description={ `确认删除「${full.name}」吗？`}
              okText="删除"
              cancelText="取消"
              okButtonProps={{ danger: true }}
              onConfirm={() => handleDelete(record)}
            >
              <Button type="link" size="small" disabled={!!full.children?.length} danger icon={<DeleteOutlined />}>
                删除
              </Button>
            </Popconfirm>
          </div>
        );
      },
    },
  ];

  return (
    <div className="sys-page">
      {contextHolder}
      <div className="sys-stats">
        <div className="sys-stat">
          <div className="sys-stat-label">权限模块</div>
          <div className="sys-stat-value">
            {stats.module}
            <small>个</small>
          </div>
        </div>
        <div className="sys-stat">
          <div className="sys-stat-label">功能页面</div>
          <div className="sys-stat-value">
            {stats.page}
            <small>个</small>
          </div>
        </div>
        <div className="sys-stat">
          <div className="sys-stat-label">接口权限点</div>
          <div className="sys-stat-value">
            {stats.api}
            <small>项</small>
          </div>
        </div>
      </div>

      <div className="sys-toolbar">
        <div className="sys-toolbar-filters">
          <Input
            className="sys-search"
            allowClear
            prefix={<SearchOutlined />}
            placeholder="搜索权限名称 / 标识"
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
          />
          <Select<TypeFilter>
            className="sys-type-select"
            value={typeFilter}
            onChange={setTypeFilter}
            options={TYPE_FILTER_OPTIONS}
            aria-label="按权限类型筛选"
          />
        </div>
        <div className="sys-toolbar-group">
          <Button icon={<ReloadOutlined />} onClick={() => void fetchData()}>
            刷新
          </Button>
          <Button onClick={() => setExpanded(allExpanded ? [] : expandableIds)}>
            {allExpanded ? "全部收起" : "全部展开"}
          </Button>
          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={() => setDrawer({ open: true, mode: "create" })}
          >
            新增权限
          </Button>
        </div>
      </div>

      {(keyword.trim() || typeFilter !== "all") && (
        <div className="sys-result-hint">
          筛选后显示 <strong>{nodes.length}</strong> 行
          {typeFilter !== "all" &&
            `（类型：${PERMISSION_TYPE_LABEL[typeFilter]}，含所属上级）`}
        </div>
      )}

      <Table<PermissionNode>
        rowKey="id"
        columns={columns}
        dataSource={nodes}
        loading={loading}
        pagination={false}
        size="middle"
        scroll={{ x: narrow ? 760 : 1040 }}
        rowClassName={(record) => `perm-row perm-row--${record.type}`}
        expandable={{
          expandedRowKeys: expanded,
          onExpandedRowsChange: (keys) => setExpanded(keys.map(Number)),
        }}
      />

      <PermissionDrawer
        open={drawer.open}
        mode={drawer.mode}
        node={drawer.node}
        parent={drawer.parent}
        nodes={nodes}
        saving={saving}
        onClose={() => setDrawer({ open: false, mode: "create" })}
        onSubmit={handleSubmit}
      />
    </div>
  );
};

export default PermissionList;
