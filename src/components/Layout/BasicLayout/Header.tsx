import { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router";
import { LocalStorageUtil } from "@/utils";
import { AuthService } from "@/services/apis/authService";

const TITLES: Record<string, { section: string; page: string }> = {
  "/home": { section: "", page: "工作台首页" },
  "/blog/blogList": { section: "博客管理", page: "博客列表" },
  // 新建和编辑共用同一个路由，所以这里用中性文案
  "/blog/blogInfo": { section: "博客管理", page: "文章编辑" },
  "/blog/tagList": { section: "博客管理", page: "博客标签" },
  "/assets/assetsList": { section: "资源管理", page: "资源列表" },
  "/system/accountList": { section: "系统管理", page: "用户列表" },
  "/system/roleList": { section: "系统管理", page: "角色管理" },
  "/system/permissionList": { section: "系统管理", page: "权限管理" },
  "/test/testPage": { section: "测试", page: "测试页面" },
};

const BELL = [
  "M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9",
  "M13.7 21a2 2 0 0 1-3.4 0",
];

const ICON = {
  chevron: ["m6 9 6 6 6-6"],
  home: ["m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1z"],
  user: [
    "M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2",
    "M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z",
  ],
  logout: [
    "M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4",
    "m16 17 5-5-5-5",
    "M21 12H9",
  ],
};

type GlyphProps = { paths: string[]; className?: string };

function Glyph({ paths, className }: GlyphProps) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.7}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {paths.map((d, i) => (
        <path key={i} d={d} />
      ))}
    </svg>
  );
}

export default function Header() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const userRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const matched = Object.entries(TITLES).find(([key]) =>
    pathname.startsWith(key),
  );
  const { section, page } = matched?.[1] ?? { section: "", page: "工作台" };

  const cancelClose = () => {
    if (closeTimer.current) {
      clearTimeout(closeTimer.current);
      closeTimer.current = null;
    }
  };
  const openMenu = () => {
    cancelClose();
    setMenuOpen(true);
  };
  // 留出 140ms 让鼠标越过触发器与菜单之间的间隙，避免闪关
  const scheduleClose = () => {
    cancelClose();
    closeTimer.current = setTimeout(() => {
      if (userRef.current?.contains(document.activeElement)) return;
      setMenuOpen(false);
    }, 140);
  };

  useEffect(() => {
    if (!menuOpen) return;
    const onPointerDown = (event: PointerEvent) => {
      if (userRef.current && !userRef.current.contains(event.target as Node)) {
        setMenuOpen(false);
      }
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMenuOpen(false);
        triggerRef.current?.focus();
      }
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [menuOpen]);

  useEffect(() => {
    cancelClose();
    setMenuOpen(false);
  }, [pathname]);

  useEffect(() => () => cancelClose(), []);

  const goTo = (path: string) => {
    setMenuOpen(false);
    navigate(path);
  };

  const handleLogout = async () => {
    const res = await AuthService.logout();
    console.log(res);
    if (res.code === 200) {
      LocalStorageUtil.remove("token");
      LocalStorageUtil.remove("selectedKeys");
      setMenuOpen(false);
      navigate("/login", { replace: true });
    }
  };

  return (
    <header className="bl-header">
      <div className="bl-crumb">
        {section && (
          <>
            <span className="bl-crumb-root">{section}</span>
            <span className="bl-crumb-sep" aria-hidden="true" />
          </>
        )}
        <h1 className="bl-crumb-current">{page}</h1>
      </div>

      <div className="bl-actions">
        <button
          type="button"
          className="bl-icon-btn"
          aria-label="通知，1 条未读"
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.7}
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
            focusable="false"
          >
            {BELL.map((d, i) => (
              <path key={i} d={d} />
            ))}
          </svg>
          <span className="bl-badge" aria-hidden="true">
            1
          </span>
        </button>
        <span className="bl-split" aria-hidden="true" />

        <div
          ref={userRef}
          className={`bl-user${menuOpen ? " is-open" : ""}`}
          onMouseEnter={openMenu}
          onMouseLeave={scheduleClose}
          onFocus={openMenu}
          onBlur={(event) => {
            if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
              scheduleClose();
            }
          }}
        >
          <button
            ref={triggerRef}
            type="button"
            className="bl-user-trigger"
            aria-label="账户菜单：Admin，超级管理员"
            aria-haspopup="menu"
            aria-expanded={menuOpen}
            aria-controls="bl-user-menu"
            onClick={() => setMenuOpen((value) => !value)}
          >
            <span className="bl-avatar" aria-hidden="true">
              A
            </span>
            <span className="bl-user-meta">
              <span className="bl-user-name">Admin</span>
              <span className="bl-user-role">超级管理员</span>
            </span>
            <Glyph paths={ICON.chevron} className="bl-user-chevron" />
          </button>

          <div
            id="bl-user-menu"
            className="bl-user-menu"
            role="menu"
            aria-label="账户操作"
          >
            <div className="bl-user-menu-head" aria-hidden="true">
              <span className="bl-avatar bl-avatar--sm">A</span>
              <span className="bl-user-menu-meta">
                <strong>Admin</strong>
                <span>超级管理员 · BMS 控制台</span>
              </span>
            </div>
            <div className="bl-user-menu-divider" role="separator" />
            <button
              type="button"
              role="menuitem"
              className="bl-user-menu-item"
              onClick={() => goTo("/home")}
            >
              <Glyph paths={ICON.home} />
              工作台首页
            </button>
            <button
              type="button"
              role="menuitem"
              className="bl-user-menu-item"
              onClick={() => goTo("/system/accountList")}
            >
              <Glyph paths={ICON.user} />
              账户管理
            </button>
            <div className="bl-user-menu-divider" role="separator" />
            <button
              type="button"
              role="menuitem"
              className="bl-user-menu-item bl-user-menu-item--danger"
              onClick={handleLogout}
            >
              <Glyph paths={ICON.logout} />
              退出登录
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
