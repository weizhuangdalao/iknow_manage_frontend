import { Popconfirm, Button, Tooltip } from "antd";

export interface DataType {
  id?: number;
  title: string; // 文章标题
  content: string; // 文章内容(可以是Markdown或HTML)
  summary: string; // 文章摘要(可选)
  slug?: string; // 用于SEO友好的URL
  isPublished: boolean; // 是否发布
  publishedAt: string; // 发布时间
  createdAt: string; //创建时间
  updatedAt: string; //更新时间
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
      title: "标题",
      dataIndex: "title",
      key: "id",
      ellipsis: true,
      render: (_: object, record: DataType) => {
        return record.title ? record.title : "/";
      },
    },
    {
      title: "文章摘要",
      dataIndex: "summary",
      key: "id",
      width: 200,
      ellipsis: {
        showTitle: true,
      },
      render: (text: string) => (
        <Tooltip placement="topLeft" title={text}>
          {text? text : "/"}
        </Tooltip>
      ),
    },
    {
      title: "是否发布",
      dataIndex: "isPublished",
      key: "id",
      render: (text: string) => (text ? text : "/"),
    },
    {
      title: "发布时间",
      dataIndex: "publishedAt",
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
      title: "更新时间",
      dataIndex: "updatedAt",
      key: "id",
      render: (text: string) => (text ? text : "/"),
    },
    {
      title: "操作",
      key: "action",
      dataIndex: "action",
      width: 180,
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
