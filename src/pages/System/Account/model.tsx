import { Popconfirm, Button, Image } from "antd";

export interface DataType {
  id?: number;
  userName: string;
  nikeName?: string;
  avatar?: string;
  password: string;
  email: string;
}
type HandleEdit = (record: DataType) => void;
type HandleDelete = (id: number) => void;
export const getColumns = (
  handleEdit: HandleEdit,
  handleDelete: HandleDelete
) => {
  return [
    {
      title: "ID",
      dataIndex: "id",
      key: "id",
    },
    {
      title: "头像",
      dataIndex: "avatar",
      key: "id",
      render: (_: object, record: DataType) => {
        return <Image width={55} src={record.avatar} alt="avatar" />;
      },
    },
    {
      title: "账户名",
      dataIndex: "userName",
      key: "id",
      render: (_: object, record: DataType) => {
        return record.userName ? <a>{record.userName}</a> : "/";
      },
    },
    {
      title: "昵称",
      dataIndex: "nikeName",
      key: "id",
      render: (text: string) => (text ? text : "/"),
    },
    {
      title: "邮箱",
      dataIndex: "email",
      key: "id",
      render: (text: string) => (text ? text : "/"),
    },
    {
      title: "修改时间",
      dataIndex: "updatedAt",
      key: "id",
      render: (text: string) => (text ? text : "/"),
    },
    {
      title: "创建时间",
      dataIndex: "createdAt",
      key: "id",
      render: (text: string) => (text ? text : "/"),
    },
    {
      title: "操作",
      key: "action",
      dataIndex: "action",
      render: (_: object, record: DataType) => (
        <>
          <Button
            type="link"
            onClick={() => {
              handleEdit(record);
            }}
          >
            编辑
          </Button>
          <Popconfirm
            title="删除确认"
            description="确认删除这条数据吗?"
            onConfirm={() => handleDelete(record.id as number)}
            okText="确定"
            cancelText="取消"
          >
            <Button type="link" danger>
              删除
            </Button>
          </Popconfirm>
        </>
      ),
    },
  ];
};
