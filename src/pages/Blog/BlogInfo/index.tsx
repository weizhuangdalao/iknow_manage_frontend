// import Tiptap from '@/components/Tiptop';
import WangEditor from "@/components/WangEditor";
import { Form, Button, Input, Switch, message } from "antd";
import { useNavigate, useParams } from "react-router";
import { useEffect, useState } from "react";
import { BlogService } from "@/services";
type FieldType = {
  title: string;
  summary: string;
  content: string;
  isPublished: boolean;
  authorId?: number; //作者
};

const AddBlog: React.FC = () => {
  const navigate = useNavigate();
  const [form] = Form.useForm();
  const [isAdd, setIsAdd] = useState(true);
  const { id } = useParams();
  const customFieldValue = Form.useWatch("content", form);
  const [messageApi, contextHolder] = message.useMessage(); // 用于显示消息提示

  useEffect(() => {
    //判断是否有路由参数，判断是否是编辑状态或添加状态
    if (id) {
      setIsAdd(false);
      getBlogDetail(id); // 获取博客详情
    } else {
      setIsAdd(true);
    }
  }, []);
  const getBlogDetail = async (id: string) => {
    const { code, data } = await BlogService.getBlogDetail(id);
    if (code === 200) {
      console.log("获取到的博客详情：", data);
      const { title, summary, content, isPublished } = data as FieldType;
      form.setFieldsValue({
        title,
        summary,
        content,
        isPublished,
      });
    }
  };
  const save = async (values: FieldType) => {
    const { code, message } = isAdd
      ? await BlogService.addBlog({
          ...values,
          authorId: 1,
        })
      : await BlogService.updateBlog(id as string, {
          ...values,
          authorId: 1,
        });
    if (code === 200) {
      messageApi.success(message);
      form.resetFields(); // 重置表单
      navigate("/blog/blogList"); // 跳转到博客列表页
    }
  };

  return (
    <>
      {contextHolder}
      <Form
        form={form}
        layout={"vertical"}
        initialValues={{ isPublished: true }}
        onFinish={save}
      >
        <Form.Item name="title" label="文章标题" rules={[{ required: true }]}>
          <Input />
        </Form.Item>
        <Form.Item name="summary" label="摘要" rules={[{ required: true }]}>
          <Input.TextArea rows={2} />
        </Form.Item>
        <Form.Item name="content" label="内容" rules={[{ required: true }]}>
          <WangEditor
            html={customFieldValue}
            setHtml={(newValue) => {
              // 当编辑器内容为空时，默认值是<p><br></p>，这会让表单验证失败
              if (newValue === "<p><br></p>") return;
              form.setFieldsValue({ content: newValue });
            }}
          />
        </Form.Item>
        <Form.Item
          name="isPublished"
          label="是否发布"
          rules={[{ required: true }]}
          valuePropName="checked"
        >
          <Switch
            checkedChildren="发布"
            unCheckedChildren="不发布"
            defaultChecked
          />
        </Form.Item>
        <Form.Item label={null}>
          <Button type="primary" htmlType="submit">
            {isAdd ? "添加" : "编辑"}博客
          </Button>
        </Form.Item>
      </Form>
    </>
  );
};

export default AddBlog;
