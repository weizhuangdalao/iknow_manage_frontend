import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Button,
  Descriptions,
  Input,
  Modal,
  Table,
  Tag,
  message,
} from "antd";
import {
  PlusOutlined,
  ReloadOutlined,
  SearchOutlined,
} from "@ant-design/icons";
import { debounce } from "lodash";
import { AccountService, RoleService } from "@/services";
import type { UserItem, UserPayload } from "@/services/apis/account";
import type { RoleItem } from "@/services/apis/role";
import { getColumns } from "./model";
import type { AccountFormValues } from "./model";
import FromModal from "./fromModal";
import type { FromModalRef } from "./fromModal";
import "../System.css";
import "./Account.css";

const PAGE_SIZE = 10;

const AccountList = () => {
  const [messageApi, contextHolder] = message.useMessage();
  const [dataSource, setDataSource] = useState<UserItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [keyword, setKeyword] = useState("");
  const [pagination, setPagination] = useState({
    current: 1,
    pageSize: PAGE_SIZE,
    total: 0,
  });

  // 弹窗
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalTitle, setModalTitle] = useState("新增账户");
  const [initialValues, setInitialValues] = useState<AccountFormValues>({
    userName: "",
  });
  const [viewUser, setViewUser] = useState<UserItem | null>(null);
  const [saving, setSaving] = useState(false);
  const formRef = useRef<FromModalRef | null>(null);

  // 角色下拉数据
  const [roles, setRoles] = useState<RoleItem[]>([]);
  const [rolesLoading, setRolesLoading] = useState(false);

  const fetchRoleOptions = useCallback(async () => {
    setRolesLoading(true);
    try {
      const res = await RoleService.getAllRoleList();
      if (res.code === 200) {
        setRoles(Array.isArray(res.data) ? res.data : []);
      }
    } catch {
      // 角色接口异常不阻塞账号列表，下拉会显示空态
    } finally {
      setRolesLoading(false);
    }
  }, []);

  const fetchData = useCallback(
    async (opts: { page?: number; keyword?: string } = {}) => {
      const page = opts.page ?? 1;
      const kw = (opts.keyword ?? "").trim();
      setLoading(true);
      try {
        const res = await AccountService.getAccountList({
          page,
          page_size: PAGE_SIZE,
          ...(kw ? { user_name: kw } : {}),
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
          messageApi.error(res.message || "加载账户列表失败");
        }
      } catch (error) {
        messageApi.error(
          error instanceof Error ? error.message : "加载账户列表失败",
        );
      } finally {
        setLoading(false);
      }
    },
    [messageApi],
  );

  useEffect(() => {
    void fetchData();
    void fetchRoleOptions();
  }, [fetchData, fetchRoleOptions]);

  // 输入即搜，防抖 400ms 避免每个字符打一次请求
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

  //删除
  const handleDelete = async (id: number) => {
    try {
      const res = await AccountService.deleteAccount(id);
      if (res.code === 200) {
        messageApi.success(res.message || "删除成功");
        // 删掉当前页最后一条时回退一页，避免停在空列表
        const nextPage =
          dataSource.length === 1 && pagination.current > 1
            ? pagination.current - 1
            : pagination.current;
        void fetchData({ page: nextPage, keyword });
      } else {
        messageApi.error(res.message || "删除失败");
      }
    } catch (error) {
      messageApi.error(error instanceof Error ? error.message : "删除失败");
    }
  };

  /** 列表行（snake_case）→ 表单值（camelCase，与后端 UserCreate/Update 一致） */
  const toFormValues = (user?: UserItem): AccountFormValues =>
    user
      ? {
        id: user.id,
        userName: user.user_name ?? "",
        nickName: user.nick_name ?? "",
        email: user.email ?? "",
        bio: user.bio ?? "",
        avatar: user.avatar ?? "",
        role_ids: user.role_ids ?? [],
        // 后端可能返回 null，按「激活」处理，避免编辑时被误判成停用
        is_active: user.is_active !== false,
      }
      : { userName: "", role_ids: [], is_active: true };

  //编辑
  const handleEdit = async (record: UserItem) => {
    try {
      setModalTitle("编辑账户");
      const res = await AccountService.getAccountDetail(record.id);
      if (res.code === 200) {
        const { roles, ...rest } = res.data;
        setInitialValues(toFormValues({ ...rest, role_ids: roles.map((role: { role_id: number }) => role.role_id) }));
        setIsModalOpen(true);
      }
    } catch (error) {
      messageApi.error(error instanceof Error ? error.message : "加载账户详情失败");
    }
  };

  //添加
  const handleAdd = () => {
    setModalTitle("新增账户");
    setInitialValues(toFormValues());
    setIsModalOpen(true);
  };

  const columns = getColumns({
    onView: async (record: UserItem) => {
      try {
        const res = await AccountService.getAccountDetail(record.id);
        if (res.code === 200) {
          const { roles, ...rest } = res.data;
          setViewUser({ ...rest, role_ids: roles.map((role: { role_id: number }) => role.role_id) });
        }
      } catch (error) {
        messageApi.error(error instanceof Error ? error.message : "加载账户详情失败");
      }
    },
    onEdit: handleEdit,
    onDelete: handleDelete,
  });

  //弹窗确认
  const handleOk = () => {
    const formInstance = formRef.current?.form;
    if (!formInstance) {
      messageApi.error("表单未正确初始化");
      return;
    }
    formInstance
      .validateFields()
      .then(() => formInstance.submit())
      .catch(() => {
        /* 校验失败时表单内联提示，保留已填内容 */
      });
  };

  const onFinish = async (values: AccountFormValues) => {
    const { id, password, ...rest } = values;
    const isActive = rest.is_active !== false;
    const basePayload: UserPayload = {
      userName: rest.userName?.trim(),
      email: rest.email?.trim() || null,
      nickName: rest.nickName?.trim() || null,
      bio: rest.bio?.trim() || null,
      role_ids: rest.role_ids ?? [],
    };
    setSaving(true);
    try {
      let response;
      if (id) {
        response = await AccountService.updateAccount(id, {
          ...basePayload,
          is_active: isActive,
        });
      } else {
        // 新增必须带密码；编辑时后端无 password 字段，不提交
        response = await AccountService.addAccount({
          ...basePayload,
          password,
        });
        // 后端 UserCreate 暂无 is_active，创建成功后补一次更新，关掉开关才真正生效
        if (response.code === 200 && !isActive && response.data?.id) {
          try {
            await AccountService.updateAccount(response.data.id, {
              is_active: false,
            });
          } catch {
            // 账号已创建成功，状态补丁失败不回滚，避免用户重复提交
            messageApi.warning("账号已创建，但停用状态设置失败，请手动编辑");
          }
        }
      }
      if (response.code === 200) {
        messageApi.success(response.message || "保存成功");
        setIsModalOpen(false);
        void fetchData({ page: id ? pagination.current : 1, keyword });
      } else {
        messageApi.error(response.message || "保存失败");
      }
    } catch (error) {
      messageApi.error(error instanceof Error ? error.message : "保存失败");
    } finally {
      setSaving(false);
    }
  };

  const roleNames = useMemo(
    () => new Map(roles.map((role) => [role.id, role.name])),
    [roles],
  );

  return (
    <div className="sys-page">
      {contextHolder}

      <div className="sys-toolbar">
        <Input
          className="sys-search"
          allowClear
          prefix={<SearchOutlined />}
          placeholder="搜索账户名"
          value={keyword}
          onChange={(e) => handleKeywordChange(e.target.value)}
        />
        <div className="sys-toolbar-group">
          <Button icon={<ReloadOutlined />} onClick={handleRefresh}>
            刷新
          </Button>
          <Button type="primary" icon={<PlusOutlined />} onClick={handleAdd}>
            新增账户
          </Button>
        </div>
      </div>

      <Table<UserItem>
        columns={columns}
        dataSource={dataSource}
        rowKey="id"
        loading={loading}
        size="middle"
        scroll={{ x: 1020 }}
        pagination={{
          current: pagination.current,
          pageSize: pagination.pageSize,
          total: pagination.total,
          showSizeChanger: false,
          showTotal: (total) => `共 ${total} 个账号`,
          onChange: (page) => void fetchData({ page, keyword }),
        }}
      />

      <Modal
        title={modalTitle}
        className="acc-modal"
        open={isModalOpen}
        onOk={handleOk}
        onCancel={() => setIsModalOpen(false)}
        okText="保存"
        cancelText="取消"
        confirmLoading={saving}
        width={620}
      >
        <FromModal
          ref={formRef}
          initialValues={initialValues}
          onFinish={onFinish}
          roles={roles}
          rolesLoading={rolesLoading}
        />
      </Modal>

      <Modal
        title="账户详情"
        open={Boolean(viewUser)}
        onCancel={() => setViewUser(null)}
        footer={
          <Button onClick={() => setViewUser(null)}>关闭</Button>
        }
        width={560}
      >
        {viewUser && (
          <Descriptions
            column={1}
            size="small"
            bordered
            items={[
              { key: "id", label: "ID", children: viewUser.id },
              { key: "user_name", label: "账户名", children: viewUser.user_name },
              {
                key: "nick_name",
                label: "昵称",
                children: viewUser.nick_name || "/",
              },
              { key: "email", label: "邮箱", children: viewUser.email || "/" },
              {
                key: "roles",
                label: "角色",
                children: viewUser.role_ids?.length
                  ? viewUser.role_ids
                    .map((id) => roleNames.get(id) ?? `#${id}`)
                    .join("、")
                  : "未分配",
              },
              {
                key: "is_active",
                label: "状态",
                children: (
                  <Tag color={viewUser.is_active ? "success" : "default"}>
                    {viewUser.is_active ? "启用" : "停用"}
                  </Tag>
                ),
              },
              {
                key: "bio",
                label: "简介",
                children: viewUser.bio || "/",
              },
              {
                key: "created_at",
                label: "创建时间",
                children: viewUser.created_at || "/",
              },
              {
                key: "updated_at",
                label: "更新时间",
                children: viewUser.updated_at || "/",
              },
            ]}
          />
        )}
      </Modal>
    </div>
  );
};

export default AccountList;
