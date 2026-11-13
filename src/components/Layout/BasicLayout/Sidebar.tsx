import React, { useState, useEffect } from "react";
import { Menu, Avatar } from "antd";
import { useNavigate } from "react-router";
import { AppstoreOutlined, SettingOutlined } from "@ant-design/icons";
import { LocalStorageUtil } from "@/utils";
const Sidebar: React.FC = () => {
  const [defaultOpenKeys, setDefaultOpenKeys] = useState<Array<string>>([]);
  const [defaultSelectedKeys, setDefaultSelectedKeys] = useState<Array<string>>([]);
  const navigate = useNavigate();
  const onClick = (e: {key: string; keyPath: Array<string> }) => {
    const {key, keyPath } = e;
    LocalStorageUtil.set("openKeys", keyPath);
    LocalStorageUtil.set("selectedKeys", [key]);
    setDefaultOpenKeys(keyPath)
    setDefaultSelectedKeys([key]);
    navigate(e.key);
  };
  const items = [
    {
      label: "博客管理",
      key: "/blog",
      icon: <AppstoreOutlined />,
      children: [{ label: "博客列表", key: "/blog/blogList" }],
    },
    {
      label: "资源管理",
      key: "/assets",
      icon: <AppstoreOutlined />,
      children: [{ label: "资源列表", key: "/assets/assetsList" }],
    },
    {
      label: "系统管理",
      key: "/system",
      icon: <AppstoreOutlined />,
      children: [{ label: "用户列表", key: "/system/accountList" }],
    },
    {
      label: "测试",
      key: "/test",
      icon: <AppstoreOutlined />,
      children: [{ label: "测试页面", key: "/test/testPage" }],
    },
  ];

  useEffect(() => {
    console.log("Sidebar组件加载");
    const openKeys = LocalStorageUtil.get("openKeys");
    const selectedKeys = LocalStorageUtil.get("selectedKeys");
    setDefaultOpenKeys(openKeys)
    setDefaultSelectedKeys(selectedKeys);
  }, []);

  return (
    <div className="maoboli m-2">
      <div className="px-5 py-3 m-3 flex items-center">
        <Avatar icon={<SettingOutlined />} />
        <span className="text-xl font-bold ml-3">B M S</span>
      </div>
      <Menu
        onClick={onClick}
        style={{ width: 256, borderRight: "none" }}
        defaultOpenKeys={defaultOpenKeys}
        defaultSelectedKeys={defaultSelectedKeys}
        mode="inline"
        items={items}
      />
    </div>
  );
};

export default Sidebar;
