import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router";
import { LocalStorageUtil } from "@/utils";
import "./Sidebar.css";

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

const ICON = {
  home: ["m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1z"],
  blog: [
    "M5 4h11l4 4v12H5a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1z",
    "M8 10h8",
    "M8 14h8",
    "M8 18h5",
  ],
  assets: ["M12 3 3 8l9 5 9-5-9-5z", "M3 12l9 5 9-5", "M3 16l9 5 9-5"],
  system: ["M4 7h9", "M17 7h3", "M4 17h3", "M11 17h9", "M15 4v6", "M8 14v6"],
  test: [
    "M9 3h6",
    "M10 3v6l-5 9a2 2 0 0 0 1.8 3h10.4a2 2 0 0 0 1.8-3l-5-9V3",
    "M7.5 15h9",
  ],
  brand: ["M5 7h14", "M5 12h9", "M5 17h5"],
  chevron: ["m6 9 6 6 6-6"],
  chevronLeft: ["m15 6-6 6 6 6"],
  chevronRight: ["m9 6 6 6-6 6"],
  menu: ["M4 7h16", "M4 12h16", "M4 17h16"],
  close: ["M6 6l12 12", "M18 6 6 18"],
};

type Leaf = { label: string; key: string };
type Group = {
  key: string;
  label: string;
  section?: string;
  icon: string[];
  /** 空数组表示直达页面（无二级菜单），如工作台首页 */
  children: Leaf[];
};

const MENU: Group[] = [
  {
    section: "总览",
    key: "/home",
    label: "工作台首页",
    icon: ICON.home,
    children: [],
  },
  {
    section: "内容管理",
    key: "/blog",
    label: "博客管理",
    icon: ICON.blog,
    children: [
      { label: "博客列表", key: "/blog/blogList" },
      { label: "博客标签", key: "/blog/tagList" },
    ],
  },
  {
    key: "/assets",
    label: "资源管理",
    icon: ICON.assets,
    children: [{ label: "资源列表", key: "/assets/assetsList" }],
  },
  {
    section: "系统设置",
    key: "/system",
    label: "系统管理",
    icon: ICON.system,
    children: [
      { label: "用户列表", key: "/system/accountList" },
      { label: "角色管理", key: "/system/roleList" },
      { label: "权限管理", key: "/system/permissionList" },
    ],
  },
  {
    key: "/test",
    label: "测试",
    icon: ICON.test,
    children: [{ label: "测试页面", key: "/test/testPage" }],
  },
];

export default function Sidebar() {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [openKeys, setOpenKeys] = useState<string[]>([]);
  const [selectedKey, setSelectedKey] = useState(pathname);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [collapsed, setCollapsed] = useState<boolean>(
    () => LocalStorageUtil.get("sidebarCollapsed") === true,
  );

  // 以当前地址为准同步选中项，直接输入 URL / 刷新也能正确高亮并展开父分组
  useEffect(() => {
    const stored = LocalStorageUtil.get("openKeys");
    const storedOpen = Array.isArray(stored) ? (stored as string[]) : [];
    const parent = MENU.find((group) =>
      group.children.some((child) => child.key === pathname),
    )?.key;
    setOpenKeys(
      parent ? Array.from(new Set([...storedOpen, parent])) : storedOpen,
    );
    setSelectedKey(pathname);
  }, [pathname]);

  const toggleGroup = (key: string) => {
    setOpenKeys((prev) => {
      const next = prev.includes(key)
        ? prev.filter((item) => item !== key)
        : [...prev, key];
      LocalStorageUtil.set("openKeys", next);
      return next;
    });
  };

  const toggleCollapsed = () => {
    setCollapsed((prev) => {
      LocalStorageUtil.set("sidebarCollapsed", !prev);
      return !prev;
    });
  };

  // 折叠态下图标只负责还原侧栏并展开对应分组，避免在图标栏里出现看不见的子菜单
  const handleParentClick = (key: string) => {
    if (!collapsed) {
      toggleGroup(key);
      return;
    }
    setCollapsed(false);
    LocalStorageUtil.set("sidebarCollapsed", false);
    setOpenKeys((prev) => {
      const next = prev.includes(key) ? prev : [...prev, key];
      LocalStorageUtil.set("openKeys", next);
      return next;
    });
  };

  const go = (key: string) => {
    setSelectedKey(key);
    LocalStorageUtil.set("selectedKeys", [key]);
    setMobileOpen(false);
    navigate(key);
  };

  return (
    <>
      <button
        type="button"
        className={`sb-toggle${mobileOpen ? " is-hidden" : ""}`}
        aria-label="打开导航菜单"
        aria-expanded={mobileOpen}
        onClick={() => setMobileOpen((value) => !value)}
      >
        <Glyph paths={mobileOpen ? ICON.close : ICON.menu} />
      </button>
      {mobileOpen && (
        <button
          type="button"
          className="sb-backdrop"
          aria-label="关闭导航菜单"
          onClick={() => setMobileOpen(false)}
        />
      )}

      <aside
        className={`sb-shell${mobileOpen ? " is-open" : ""}${
          collapsed ? " is-collapsed" : ""
        }`}
      >
        {mobileOpen && (
          <button
            type="button"
            className="sb-close"
            aria-label="关闭导航菜单"
            onClick={() => setMobileOpen(false)}
          >
            <Glyph paths={ICON.close} />
          </button>
        )}
        <div className="sb-brand">
          <span className="sb-logo">
            <Glyph paths={ICON.brand} />
          </span>
          <div>
            <div className="sb-brand-name">BMS</div>
            <div className="sb-brand-sub">CONTENT CONSOLE</div>
          </div>
        </div>
        <div className="sb-divider" />

        <nav className="sb-nav" aria-label="主导航">
          <ul>
            {MENU.map((group) => {
              const isDirect = group.children.length === 0;
              const isOpen = openKeys.includes(group.key);
              const hasActive = isDirect
                ? selectedKey === group.key
                : group.children.some((child) => child.key === selectedKey);
              const subId = `sb-sub${group.key.replace(/\//g, "-")}`;
              return (
                <li key={group.key}>
                  {group.section && (
                    <div className="sb-section">{group.section}</div>
                  )}

                  {isDirect ? (
                    <button
                      type="button"
                      className={`sb-parent sb-parent--direct${
                        hasActive ? " is-active" : ""
                      }`}
                      aria-current={hasActive ? "page" : undefined}
                      aria-label={collapsed ? group.label : undefined}
                      title={collapsed ? group.label : undefined}
                      onClick={() => go(group.key)}
                    >
                      <span className="sb-icon">
                        <Glyph paths={group.icon} />
                      </span>
                      <span className="sb-label">{group.label}</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      className={`sb-parent${isOpen ? " is-open" : ""}${
                        hasActive ? " has-active" : ""
                      }`}
                      aria-expanded={collapsed ? undefined : isOpen}
                      aria-controls={collapsed ? undefined : subId}
                      aria-label={collapsed ? group.label : undefined}
                      title={collapsed ? group.label : undefined}
                      onClick={() => handleParentClick(group.key)}
                    >
                      <span className="sb-icon">
                        <Glyph paths={group.icon} />
                      </span>
                      <span className="sb-label">{group.label}</span>
                      <Glyph paths={ICON.chevron} className="sb-chevron" />
                    </button>
                  )}

                  {!isDirect && (
                    <div
                      id={subId}
                      className={`sb-sub${isOpen ? " is-open" : ""}`}
                    >
                      <div className="sb-sub-inner">
                        <ul>
                          {group.children.map((child) => {
                            const active = selectedKey === child.key;
                            return (
                              <li key={child.key}>
                                <button
                                  type="button"
                                  className={`sb-leaf${active ? " is-active" : ""}`}
                                  aria-current={active ? "page" : undefined}
                                  onClick={() => go(child.key)}
                                >
                                  <span className="sb-dot" aria-hidden="true" />
                                  <span className="sb-label">{child.label}</span>
                                </button>
                              </li>
                            );
                          })}
                        </ul>
                      </div>
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="sb-footer">
          <span className="sb-pulse" aria-hidden="true" />
          <span className="sb-footer-label">SYSTEM ONLINE</span>
          <span className="sb-version">v1.0</span>
          <button
            type="button"
            className="sb-collapse"
            aria-label={collapsed ? "展开侧栏" : "收起侧栏"}
            aria-expanded={!collapsed}
            title={collapsed ? "展开侧栏" : "收起侧栏"}
            onClick={toggleCollapsed}
          >
            <Glyph paths={collapsed ? ICON.chevronRight : ICON.chevronLeft} />
          </button>
        </div>
      </aside>
    </>
  );
}
