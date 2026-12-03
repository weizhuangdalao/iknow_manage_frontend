// 主布局（未登录）
import { Outlet } from "react-router";
import "./AuthLayout.css";

const AuthLayout = () => {
  return (
    <div className="auth-root">
      <div className="auth-aurora" aria-hidden="true" />
      <Outlet />
    </div>
  );
};

export default AuthLayout;
