import { useCallback, useEffect, useMemo, useState, useRef } from "react";
import { Button, Input, Popconfirm, Spin, Tag, message, Table } from "antd";
import {
  PlusOutlined,
  ReloadOutlined,
  SearchOutlined,
} from "@ant-design/icons";
import { PermissionService, RoleService } from "@/services";
import type { PermissionNode } from "@/services/apis/permission";
import type { RoleItem, RolePayload, RolePermission } from "@/services/apis/role";
import { flattenPermission, normalizePermissionTree } from "../permissionUtils";
import { getColumns } from "./model";
import RoleDrawer from "./RoleDrawer";
import type { RoleDrawerMode, RoleFormValues } from "./RoleDrawer";
import { debounce } from 'lodash';
import "../System.css";


const RoleList = () => {
  const [messageApi, contextHolder] = message.useMessage();
  const [roles, setRoles] = useState<RoleItem[]>([]);
  const [permissions, setPermissions] = useState<PermissionNode[]>([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [narrow, setNarrow] = useState(
    () => typeof window !== "undefined" && window.innerWidth < 768,
  );
  const [drawer, setDrawer] = useState<{
    open: boolean;
    mode: RoleDrawerMode;
    role?: RoleItem & { permission_ids?: number[] };
  }>({ open: false, mode: "create" });
  const [keyword, setKeyword] = useState(""); // 搜索关键词
  const [pagination, setPagination] = useState({
    current: 1,
    total: 0,
    pageSize: 10,
  });

  useEffect(() => {
    fetchRoles({});
  }, []);

  // 权限 id → 所属模块名，用于列表里的「权限范围」
  const moduleNameById = useMemo(() => {
    const map = new Map<number, string>();
    flattenPermission(permissions).forEach((item) =>
      map.set(item.id, item.moduleName),
    );
    return map;
  }, [permissions]);

  const moduleNamesOf = useCallback(
    (ids: number[]) => {
      const names = new Set<string>();
      ids.forEach((raw) => {
        // 后端有时把 id 序列化成字符串，统一转成数字再查表
        const name = moduleNameById.get(Number(raw));
        if (name) names.add(name);
      });
      return [...names];
    },
    [moduleNameById],
  );

  const fetchPermissions = useCallback(async () => {
    try {
      const res = await PermissionService.getPermissionTree();
      if (res.code === 200 && res.data?.length) {
        // 后端叶子节点的 children 是空数组，统一归一化后再进树，避免类型值不规范
        setPermissions(normalizePermissionTree(res.data));
        return true;
      }
    } catch {
      /* 接口未就绪时走演示数据 */
    }
    return false;
  }, []);

  // 角色抽屉里的权限树依赖这份数据，挂载时一并拉取
  useEffect(() => {
    void fetchPermissions();
  }, [fetchPermissions]);

  const fetchRoles = async ({ page = 1, pageSize = 10, keyword = '' }: { page?: number, pageSize?: number, keyword?: string }) => {
    setLoading(true);
    try {
      const params = { page, pageSize, keyword };
      const res = await RoleService.getRoleList(params);
      if (res.code === 200) {
        const { list = [], total = 0, page = 1, page_size = 10 } = res.data || {};
        setRoles(list);
        setPagination({ current: page, total, pageSize: page_size });
      }
    } catch {
      /* 接口未就绪时走演示数据 */
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    const onResize = () => setNarrow(window.innerWidth < 768);
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  const handleSubmit = async (
    values: RoleFormValues,
    permissionIds: number[],
  ) => {
    const payload: RolePayload = {
      name: values.name.trim(),
      code: values.code.trim(),
      description: values.description?.trim() || undefined,
      is_active: values.is_active,
      permission_ids: permissionIds,
    };

    setSaving(true);
    try {
      if (drawer.mode === "edit" && drawer.role) {
        const res = await RoleService.updateRole(drawer.role.id, payload);
        if (res.code !== 200) throw new Error(res.message || "更新失败");
        messageApi.success(res.message || "角色已更新");
      } else {
        const res = await RoleService.createRole(payload);
        if (res.code !== 200) throw new Error(res.message || "创建失败");
        messageApi.success(res.message || "创建成功");
      }
      await fetchRoles({ page: pagination.current, pageSize: pagination.pageSize, keyword });
      setDrawer({ open: false, mode: "create" });
    } catch (error) {
      messageApi.error(
        error instanceof Error ? error.message : "保存失败，请稍后重试",
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (role: RoleItem) => {
    try {
      const res = await RoleService.deleteRole(role.id);
      if (res.code === 200) {
        messageApi.success(res.message || "删除成功");
      } else {
        throw new Error(res.message || "删除失败");
      }
      await fetchRoles({ page: pagination.current, pageSize: pagination.pageSize, keyword });
    } catch (error) {
      messageApi.error(
        error instanceof Error ? error.message : "删除失败，请稍后重试",
      );
    }
  };

  const columns = getColumns({
    moduleNamesOf,
    onView: (role) => setDrawer({ open: true, mode: "view", role }),
    onEdit: async (role) => {
      try {
        const res = await RoleService.getRoleDetail(role.id);
        if (res.code === 200) {
          const { permissions, ...role } = res.data || {};
          let roleWithPermissions = { ...role,  permission_ids: permissions?.map((item: RolePermission) => item.permission_id) || [] };
          setDrawer({ open: true, mode: "edit", role: roleWithPermissions });
        }
      } catch {
        /* 接口未就绪时走演示数据 */
      }
    },
    onDelete: handleDelete,
  });

  const handlePageChange = (page: number, pageSize: number) => {
    setPagination({ ...pagination, current: page, pageSize });
    fetchRoles({ page, pageSize, keyword });
  };

  const searchRef = useRef(
    debounce((keyword: string) => {
      fetchRoles({ keyword }); // 参数显式传入
    }, 500)
  );
  // 清理
  useEffect(() => () => searchRef.current.cancel(), []);

  function refresh() {
    setPagination({ current: 1, total: 0, pageSize: 10 });
    setKeyword("");
    fetchRoles({})
  }

  return (
    <div className="sys-page">
      {contextHolder}

      <div className="sys-toolbar">
        <Input
          className="sys-search"
          allowClear
          prefix={<SearchOutlined />}
          placeholder="搜索角色名称 / 编码"
          value={keyword}
          onChange={(e) => {
            setKeyword(e.target.value);
            searchRef.current(e.target.value);
          }}
        />
        <div className="sys-toolbar-group">
          <Button icon={<ReloadOutlined />} onClick={() => refresh()}>
            刷新
          </Button>
          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={() => setDrawer({ open: true, mode: "create" })}
          >
            新增角色
          </Button>
        </div>
      </div>

      {narrow ? (
        <Spin spinning={loading}>
          {roles.length ? (
            <div className="role-cards">
              {roles.map((role) => {
                return (
                  <article className="role-card" key={role.id}>
                    <div className="role-card-head">
                      <span className="role-avatar" aria-hidden="true">
                        {role.name.slice(0, 1)}
                      </span>
                      <span className="role-card-title">
                        <span className="role-name">{role.name}</span>
                        <span className="role-code">{role.code}</span>
                      </span>
                      <Tag color={role.is_active ? "success" : "default"}>
                        {role.is_active ? "启用" : "停用"}
                      </Tag>
                    </div>

                    <p className="role-card-desc">
                      {role.description || "暂无描述"}
                    </p>
                    <div className="role-card-foot">
                      <Button
                        onClick={() =>
                          setDrawer({ open: true, mode: "view", role })
                        }
                      >
                        查看
                      </Button>
                      <Button
                        onClick={() =>
                          setDrawer({ open: true, mode: "edit", role })
                        }
                      >
                        编辑
                      </Button>
                      <Popconfirm
                        title="删除角色"
                        description={`确认删除「${role.name}」吗？`}
                        okText="删除"
                        cancelText="取消"
                        okButtonProps={{ danger: true }}
                        onConfirm={() => handleDelete(role)}
                      >
                        <Button danger>删除</Button>
                      </Popconfirm>
                    </div>
                  </article>
                );
              })}
            </div>
          ) : (
            <div className="role-cards-empty">
              {loading ? "加载中…" : "没有匹配的角色"}
            </div>
          )}
        </Spin>
      ) : (
        <Table<RoleItem>
          rowKey="id"
          columns={columns}
          dataSource={roles}
          loading={loading}
          scroll={{ x: 900 }}
          pagination={{
            ...pagination,
            onChange: handlePageChange,
            showSizeChanger: true,
            showTotal: (total) => `共 ${total} 个角色`,
          }}
        />
      )}

      <RoleDrawer
        open={drawer.open}
        mode={drawer.mode}
        role={drawer.role}
        permissions={permissions}
        saving={saving}
        onClose={() => setDrawer({ open: false, mode: "create" })}
        onSubmit={handleSubmit}
      />
    </div>
  );
};

export default RoleList;
