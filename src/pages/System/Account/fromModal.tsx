import { Form, Input, Upload, message } from "antd";
import { useState, forwardRef, useImperativeHandle, useEffect } from "react";
import { LoadingOutlined, PlusOutlined } from "@ant-design/icons";
import type { GetProp, UploadProps } from "antd";
import { CommonService } from "@/services";

interface FromModalProps {
  initialValues: DataType;
  setInitialValues: (values: DataType) => void;
  onFinish: (values: DataType) => void; // 添加onFinish回调
}
interface DataType {
  id?: number;
  userName: string;
  avatar?: string; // 头像字段
  nikeName?: string;
  password: string;
  email: string;
}
type FileType = Parameters<GetProp<UploadProps, "beforeUpload">>[0];

let shouldUpdate = true; // 用于控制是否需要更新表单

const FromModal = forwardRef(
  ({ initialValues, setInitialValues, onFinish }: FromModalProps, ref) => {
    const [messageApi, contextHolder] = message.useMessage(); // 用于显示消息提示
    const [form] = Form.useForm();
    const [loading, setLoading] = useState(false);
    useImperativeHandle(ref, () => ({ form }));

    // 关键：当initialValues变化时重置表单
    useEffect(() => {
      form.resetFields();
      form.setFieldsValue(initialValues);
    }, [initialValues]);

    const beforeUpload = (file: FileType) => {
      const isJpgOrPng =
        file.type === "image/jpeg" || file.type === "image/png";
      if (!isJpgOrPng) {
        messageApi.error("You can only upload JPG/PNG file!");
      }
      const isLt2M = file.size / 1024 / 1024 < 2;
      if (!isLt2M) {
        messageApi.error("Image must smaller than 2MB!");
      }
      shouldUpdate = isJpgOrPng && isLt2M; // 更新shouldUpdate状态
      return isJpgOrPng && isLt2M;
    };

    const handleChange: UploadProps["onChange"] = (info) => {
      if (info.file.status === "uploading") {
        setLoading(true);
        return;
      }
    };

    const customRequest: UploadProps["customRequest"] = async ({ file }) => {
      if (!shouldUpdate) return; // 如果shouldUpdate为false，则不执行上传逻辑
      const formData = new FormData();
      formData.append("file", file);
      const res = await CommonService.upload(formData);
      const { code, data } = res as {
        code: number;
        data: { fileName: string; filePath: string };
      };
      if (code === 200) {
        setInitialValues({
          ...initialValues,
          avatar: data.filePath, // 更新avatar字段
        });
      }
    };

    const uploadButton = (
      <button style={{ border: 0, background: "none" }} type="button">
        {loading ? <LoadingOutlined /> : <PlusOutlined />}
        <div style={{ marginTop: 8 }}>Upload</div>
      </button>
    );

    return (
      <>
        {contextHolder}
        <Form
          form={form}
          initialValues={initialValues}
          labelCol={{ span: 4 }}
          wrapperCol={{ span: 18 }}
          layout="horizontal"
          style={{ maxWidth: 600 }}
          onFinish={onFinish}
        >
          <Form.Item noStyle shouldUpdate>
            {({ getFieldValue }) =>
              getFieldValue("id") ? (
                <Form.Item label="ID" name="id">
                  <Input disabled />
                </Form.Item>
              ) : null
            }
          </Form.Item>
          <Form.Item label="头像" name="avatar">
            <Upload
              name="file"
              listType="picture-card"
              showUploadList={false}
              // action="http://192.168.1.102:3001/api/upload"
              action="#"
              beforeUpload={beforeUpload}
              onChange={handleChange}
              customRequest={customRequest}
            >
              {initialValues.avatar ? (
                <img src={initialValues.avatar} alt="avatar" style={{ width: "100%" }} />
              ) : (
                uploadButton
              )}
            </Upload>
          </Form.Item>
          <Form.Item
            label="账号"
            name="userName"
            rules={[{ required: true, message: "请输入账号" }]}
          >
            <Input />
          </Form.Item>
          <Form.Item
            label="密码"
            name="password"
            rules={[{ required: true, message: "请输入密码" }]}
          >
            <Input.Password />
          </Form.Item>
          <Form.Item
            label="邮箱"
            name="email"
            rules={[{ required: true, message: "请输入邮箱" }]}
          >
            <Input />
          </Form.Item>
          <Form.Item
            label="昵称"
            name="nikeName"
            rules={[{ required: false, message: "请输入昵称" }]}
          >
            <Input />
          </Form.Item>
        </Form>
      </>
    );
  }
);

export default FromModal;
