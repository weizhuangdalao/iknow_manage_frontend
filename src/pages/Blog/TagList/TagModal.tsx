import { Form, Input, Modal } from "antd";
import { useEffect } from "react";
import type { TagItem, TagPayload } from "@/services/apis/tag";

interface TagModalProps {
  open: boolean;
  mode: "create" | "edit";
  /** 编辑时传入当前标签，新增时为 null */
  tag: TagItem | null;
  saving: boolean;
  onCancel: () => void;
  onSubmit: (values: TagPayload) => void;
}

interface TagFormValues {
  title: string;
  sub_title: string;
  description?: string;
}

export default function TagModal({
  open,
  mode,
  tag,
  saving,
  onCancel,
  onSubmit,
}: TagModalProps) {
  const [form] = Form.useForm<TagFormValues>();
  const isEdit = mode === "edit";

  // 复用一个表单实例，打开时按当前标签回填，避免残留上一次的输入
  useEffect(() => {
    if (!open) return;
    form.resetFields();
    form.setFieldsValue(
      tag
        ? {
            title: tag.title,
            sub_title: tag.sub_title,
            description: tag.description,
          }
        : { title: "", sub_title: "", description: "" },
    );
  }, [open, tag, form]);

  const handleOk = () => {
    form
      .validateFields()
      .then((values) => {
        onSubmit({
          title: values.title.trim(),
          sub_title: values.sub_title.trim(),
          description: values.description?.trim() ?? "",
        });
      })
      .catch(() => {
        /* 校验失败时表单内联提示，保留已填内容 */
      });
  };

  return (
    <Modal
      title={isEdit ? "编辑标签" : "新增标签"}
      open={open}
      onOk={handleOk}
      onCancel={onCancel}
      okText={isEdit ? "保存修改" : "创建"}
      cancelText="取消"
      confirmLoading={saving}
      width={520}
      maskClosable={!saving}
      className="tag-modal"
    >
      <Form<TagFormValues>
        form={form}
        layout="vertical"
        requiredMark="optional"
      >
        <Form.Item
          label="标签名"
          name="title"
          rules={[
            { required: true, message: "请输入标签名" },
            { max: 64, message: "标签名最多 64 个字符" },
          ]}
          extra="标签名唯一，建议用简短名词，如「前端」"
        >
          <Input placeholder="例如：前端" allowClear maxLength={64} />
        </Form.Item>

        <Form.Item
          label="副标题"
          name="sub_title"
          rules={[
            { required: true, message: "请输入副标题" },
            { max: 64, message: "副标题最多 64 个字符" },
          ]}
          extra="用于列表更细的区分，同样唯一"
        >
          <Input placeholder="例如：Web 前端开发" allowClear maxLength={64} />
        </Form.Item>

        <Form.Item
          label="描述"
          name="description"
          rules={[{ max: 255, message: "描述最多 255 个字符" }]}
        >
          <Input.TextArea
            placeholder="这个标签涵盖哪些内容，选填"
            rows={3}
            maxLength={255}
            showCount
          />
        </Form.Item>
      </Form>
    </Modal>
  );
}
