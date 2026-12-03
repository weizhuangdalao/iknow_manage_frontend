import { Form, Input, Select, Switch, Upload, message } from "antd";
import type { FormInstance } from "antd";
import { useState, forwardRef, useImperativeHandle, useEffect } from "react";
import { LoadingOutlined, PlusOutlined } from "@ant-design/icons";
import type { GetProp, UploadProps } from "antd";
import { CommonService } from "@/services";
import type { RoleItem } from "@/services/apis/role";
import type { AccountFormValues } from "./model";

interface FromModalProps {
  initialValues: AccountFormValues;
  onFinish: (values: AccountFormValues) => void;
  /** 角色下拉数据，由列表页统一拉取后传入 */
  roles: RoleItem[];
  rolesLoading?: boolean;
}

export interface FromModalRef {
  form: FormInstance<AccountFormValues>;
}

type FileType = Parameters<GetProp<UploadProps, "beforeUpload">>[0];

const FromModal = forwardRef<FromModalRef, FromModalProps>(
  ({ initialValues, onFinish, roles, rolesLoading }, ref) => {
    const [messageApi, contextHolder] = message.useMessage();
    const [form] = Form.useForm<AccountFormValues>();
    const [uploading, setUploading] = useState(false);
    const avatar = Form.useWatch("avatar", form);
    const isEdit = Boolean(initialValues.id);

    useImperativeHandle(ref, () => ({ form }));

    // 弹窗复用时用新的 initialValues 覆盖上一次的输入
    useEffect(() => {
      form.resetFields();
      form.setFieldsValue(initialValues);
    }, [form, initialValues]);

    const roleOptions = roles.map((role) => ({
      value: role.id,
      label: `${role.name}（${role.code}）`,
      disabled: role.is_active === false,
    }));

    const beforeUpload = (file: FileType) => {
      const isJpgOrPng =
        file.type === "image/jpeg" || file.type === "image/png";
      if (!isJpgOrPng) {
        messageApi.error("只能上传 JPG / PNG 格式的图片");
        return Upload.LIST_IGNORE;
      }
      if (file.size / 1024 / 1024 >= 2) {
        messageApi.error("图片大小不能超过 2MB");
        return Upload.LIST_IGNORE;
      }
      return true;
    };

    const customRequest: UploadProps["customRequest"] = async ({ file }) => {
      setUploading(true);
      try {
        const formData = new FormData();
        formData.append("file", file as File);
        const res = await CommonService.upload(formData);
        const { code, data } = res as {
          code: number;
          data: { fileName: string; filePath: string };
        };
        if (code === 200) {
          // 只更新头像字段，不能整表单重置，否则会清掉用户已填的其它内容
          form.setFieldValue("avatar", data.filePath);
        }
      } catch {
        messageApi.error("头像上传失败，请稍后重试");
      } finally {
        setUploading(false);
      }
    };

    const uploadButton = (
      <button className="acc-upload-btn" type="button">
        {uploading ? <LoadingOutlined /> : <PlusOutlined />}
        <div style={{ marginTop: 8 }}>上传</div>
      </button>
    );

    return (
      <>
        {contextHolder}
        <Form
          form={form}
          initialValues={initialValues}
          labelCol={{ span: 5 }}
          wrapperCol={{ span: 18 }}
          layout="horizontal"
          style={{ maxWidth: 560 }}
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
              action="#"
              accept="image/png,image/jpeg"
              beforeUpload={beforeUpload}
              customRequest={customRequest}
            >
              {avatar ? (
                <img
                  src={avatar}
                  alt="头像预览"
                  style={{ width: "100%", borderRadius: 6 }}
                />
              ) : (
                uploadButton
              )}
            </Upload>
          </Form.Item>

          <Form.Item
            label="账号"
            name="userName"
            rules={[
              { required: true, message: "请输入账号" },
              { min: 5, message: "账号至少 5 个字符" },
              { max: 32, message: "账号最多 32 个字符" },
            ]}
          >
            <Input placeholder="请输入账号" allowClear />
          </Form.Item>

          <Form.Item
            label="密码"
            name="password"
            rules={
              isEdit
                ? []
                : [
                    { required: true, message: "请输入密码" },
                    { min: 3, message: "密码至少 3 个字符" },
                  ]
            }
            extra={isEdit ? "留空表示不修改密码" : undefined}
          >
            <Input.Password
              placeholder={isEdit ? "不修改请留空" : "请输入密码"}
              autoComplete="new-password"
            />
          </Form.Item>

          <Form.Item
            label="角色"
            name="role_ids"
            extra="可多选，用户将获得所选角色的全部权限"
          >
            <Select
              mode="multiple"
              allowClear
              showSearch
              optionFilterProp="label"
              placeholder="请选择角色"
              options={roleOptions}
              loading={rolesLoading}
              notFoundContent={rolesLoading ? "角色加载中…" : "暂无可用角色"}
            />
          </Form.Item>

          <Form.Item
            label="邮箱"
            name="email"
            rules={[{ type: "email", message: "请输入正确的邮箱地址" }]}
          >
            <Input placeholder="请输入邮箱" allowClear />
          </Form.Item>

          <Form.Item label="昵称" name="nickName">
            <Input placeholder="请输入昵称" allowClear />
          </Form.Item>

          <Form.Item label="用户简介" name="bio">
            <Input.TextArea placeholder="请输入用户简介" rows={4} maxLength={512} showCount />
          </Form.Item>

          <Form.Item
            label="是否激活"
            name="is_active"
            valuePropName="checked"
            extra="停用后该账号无法登录，可随时重新启用"
          >
            <Switch checkedChildren="启用" unCheckedChildren="停用" />
          </Form.Item>
        </Form>
      </>
    );
  },
);

export default FromModal;
