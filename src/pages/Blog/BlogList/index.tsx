import { Table, Spin, message, Button } from "antd";
import { getColumns } from "./model";
import type { DataType } from "./model.tsx";
import { useNavigate } from "react-router";
import { useState, useEffect } from "react";
import { BlogService } from "@/services";

const BlogList: React.FC = () => {
  const [messageApi, contextHolder] = message.useMessage(); // 用于显示消息提示
  console.log("BlogList组件加载", messageApi);
  const [dataSource, setDataSource] = useState([]); // 表格数据源
  const [loading, setLoading] = useState(false); // 加载状态
  const navigate = useNavigate();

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
        await BlogService.getBlogList(parmas);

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
    const res = await BlogService.deleteBlog(id);
    const { message: msg } = res as { code?: number; message: string };
    messageApi.success(msg);
    fetchData();
  };

  //编辑
  function handleEdit(record: DataType) {
    const { id } = record;
    navigate(`/blog/blogInfo/${id}`);
  }

  const columns = getColumns(handleEdit, handleDelete); // 获取表格列配置

  function gotoAdd() {
    navigate("/blog/blogInfo");
  }
  return (
    <>
      {contextHolder}
      <Spin spinning={loading}>
        <Button type="primary" onClick={gotoAdd}>
          新增
        </Button>
        <Table<DataType>
          columns={columns}
          dataSource={dataSource}
          rowKey="id"
        ></Table>
      </Spin>
    </>
  );
};

export default BlogList;
