import { AuthService } from "@/services";
import { useState } from "react";
import type { FormEvent } from "react";
import { message } from "antd";
import { useNavigate } from "react-router";
import { LocalStorageUtil } from "@/utils";
import ParticleField from "./ParticleField";
import "./Login.css";

export default function Login() {
  const navigate = useNavigate();
  const [messageApi, contextHolder] = message.useMessage();
  const [loginData, setLoginData] = useState({
    username: "",
    password: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const updateField = (field: "username" | "password") => (value: string) => {
    setLoginData((prev) => ({ ...prev, [field]: value }));
    if (error) setError("");
  };

  /** 表单提交：点按钮或按 Enter 都会走到这里 */
  async function loginHandle(e?: FormEvent<HTMLFormElement>) {
    e?.preventDefault();
    if (loading) return;

    const username = loginData.username.trim();
    if (!username || !loginData.password) {
      setError("请填写账号与密码");
      return;
    }

    setError("");
    setLoading(true);
    let success = false;
    try {
      const { code, message: msg, data } = await AuthService.login({
        username,
        password: loginData.password,
      });
      if (code === 200) {
        LocalStorageUtil.set("token", data.access_token);
        LocalStorageUtil.set("refresh_token", data.refresh_token);
        success = true;
        messageApi.success(msg || "登录成功");
        navigate("/home", { replace: true });
      } else {
        setError(msg || "登录失败，请稍后重试");
      }
    } catch {
      // 失败时保留已填内容，只做提示
      setError("账号或密码不正确，请重新输入");
    } finally {
      if (!success) setLoading(false);
    }
  }

  return (
    <div className="lg-page">
      {contextHolder}
      <ParticleField />

      <main className="lg-card">
        <div className="lg-brand">
          <span className="lg-mark" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none">
              <path
                d="M12 2.6l1.95 5.9 5.95 1.5-4.5 4.1 1.15 6L12 17.15 7.45 20.1l1.15-6-4.5-4.1 5.95-1.5L12 2.6Z"
                fill="currentColor"
              />
            </svg>
          </span>
          <span className="lg-brand-text">
            <strong>BMS</strong>
            <small>CONTENT CONSOLE</small>
          </span>
        </div>

        <header className="lg-head">
          <p className="lg-eyebrow">
            <span className="lg-eyebrow-dot" aria-hidden="true" />
            SECURE SIGN IN
          </p>
          <h1 className="lg-title">WELCOME BACK</h1>
          <p className="lg-sub">登录内容控制台，管理博客、资源与账号。</p>
        </header>

        <form className="lg-form" onSubmit={loginHandle} noValidate>
          <div className="lg-field">
            <input
              id="lg-username"
              name="username"
              type="text"
              className="lg-input"
              placeholder=" "
              autoComplete="username"
              autoFocus
              value={loginData.username}
              onChange={(e) => updateField("username")(e.target.value)}
              disabled={loading}
            />
            <label className="lg-label" htmlFor="lg-username">
              USERNAME
            </label>
          </div>

          <div className="lg-field">
            <input
              id="lg-password"
              name="password"
              type="password"
              className="lg-input"
              placeholder=" "
              autoComplete="current-password"
              value={loginData.password}
              onChange={(e) => updateField("password")(e.target.value)}
              disabled={loading}
            />
            <label className="lg-label" htmlFor="lg-password">
              PASSWORD
            </label>
          </div>

          <p className="lg-error" role="alert" aria-live="polite">
            {error}
          </p>

          <button type="submit" className="lg-submit" disabled={loading} aria-busy={loading}>
            {loading ? (
              <>
                <span className="lg-spinner" aria-hidden="true" />
                SIGNING IN
              </>
            ) : (
              <>
                LOGIN
                <svg className="lg-arrow" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <path
                    d="M5 12h13M12.5 5.5 19 12l-6.5 6.5"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </>
            )}
          </button>
        </form>

        <p className="lg-hint">
          按 <kbd className="lg-kbd">Enter</kbd> 快速登录
        </p>
      </main>

      <p className="lg-copyright">© 2026 BMS · CONTENT CONSOLE</p>
    </div>
  );
}
