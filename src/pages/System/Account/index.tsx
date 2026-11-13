import { Table, Spin, message, Button, Modal } from "antd";
import { getColumns } from "./model.tsx";
import type { DataType } from "./model.tsx";
import { useState, useEffect, useRef } from "react";
import { AccountService } from "@/services";
import FromModal from "./fromModal.tsx";

interface FormInstance {
  validateFields: () => Promise<void>;
  submit: () => void;
  resetFields: () => void;
}

const AccountList: React.FC = () => {
  const [isModalOpen, setIsModalOpen] = useState(false); // 控制模态框的显示与隐藏
  const [initialValues, setInitialValues] = useState<DataType>({} as DataType); // 用于存储表单的初始值
  const [messageApi, contextHolder] = message.useMessage(); // 用于显示消息提示
  const [dataSource, setDataSource] = useState([]); // 表格数据源
  const [loading, setLoading] = useState(false); // 加载状态
  const [modalTitle, setModalTitle] = useState("编辑账户"); // 模态框标题
  const formRef = useRef<{ form: FormInstance } | null>(null); //
  useEffect(() => {
    fetchData();
  }, []);
  //获取列表
  const fetchData = async () => {
    setLoading(true);
    try {
      const parmas = {
        page: 1,
        pageSize: 10,
      };

      const response: { code?: number; data?: object } =
        await AccountService.getAccountList(parmas);

      if (response.code === 200) {
        const { data } = response as { code: number; data: { list: [] } };
        setDataSource(data.list);
      }
    } catch (error) {
      console.error("Error fetching data:", error);
    } finally {
      setLoading(false);
    }
  };

  //删除
  const handleDelete = async (id: number) => {
    const res = await AccountService.deleteAccount(id);
    const { message: msg } = res as { code?: number; message: string };
    messageApi.success(msg);
    fetchData();
  };

  //编辑
  function handleEdit(record: DataType) {
    setIsModalOpen(true);
    setModalTitle("编辑账户");
    setInitialValues({
      id: record.id,
      userName: record.userName,
      password: record.password,
      avatar: record.avatar,
      email: record.email,
      nikeName: record.nikeName,
    });
  }
  //添加
  function handleAdd() {
    setIsModalOpen(true);
    setModalTitle("新增账户");
    setInitialValues({
      userName: "",
      password: "",
      avatar: "",
      email: "",
      nikeName: "",
    });
  }

  const columns = getColumns(handleEdit, handleDelete); // 获取表格列配置
  //弹窗确认
  const handleOk = () => {
    const formInstance = formRef.current?.form;
    if (!formInstance) {
      messageApi.error("表单未正确初始化");
      return;
    }
    formInstance
      .validateFields()
      .then(() => {
        formRef.current?.form.submit();
      })
      .catch((error) => {
        console.error("Validation failed:", error);
      });
  };

  const onFinish: (values: DataType) => Promise<void> = async (
    values: DataType
  ) => {
    console.log("onFinish", values);
    const { id, ...data } = values;
    let response: { code?: number; message?: string };
    if (!id) {
      response = await AccountService.addAccount(data);
    } else {
      response = await AccountService.updateAccount(id, data);
    }
    if (response.code === 200) {
      messageApi.success(response.message);
      formRef.current?.form.resetFields();
      setIsModalOpen(false);
      fetchData();
    }
  };

  const handleCancel = () => {
    setIsModalOpen(false);
  };

  return (
    <>
      {contextHolder}
      <Spin spinning={loading}>
        <Button type="primary" onClick={handleAdd}>
          新增
        </Button>
        <Table<DataType>
          columns={columns}
          dataSource={dataSource}
          rowKey="id"
        ></Table>
      </Spin>
      <Modal
        title={modalTitle}
        closable={{ "aria-label": "Custom Close Button" }}
        open={isModalOpen}
        onOk={handleOk}
        onCancel={handleCancel}
      >
        {
          <FromModal
            ref={formRef}
            initialValues={initialValues}
            setInitialValues={setInitialValues}
            onFinish={onFinish}
          />
        }
      </Modal>
    </>
  );
};

export default AccountList;
