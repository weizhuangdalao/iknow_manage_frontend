import { Link } from "react-router";
import "./Home.css";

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
  blog: [
    "M5 4h11l4 4v12H5a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1z",
    "M8 10h8",
    "M8 14h8",
    "M8 18h5",
  ],
  write: [
    "M12 20h9",
    "M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4 12.5-12.5z",
  ],
  assets: ["M12 3 3 8l9 5 9-5-9-5z", "M3 12l9 5 9-5", "M3 16l9 5 9-5"],
  users: [
    "M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2",
    "M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z",
    "M22 21v-2a4 4 0 0 0-3-3.87",
    "M16 3.13a4 4 0 0 1 0 7.75",
  ],
  arrow: ["M5 12h14", "m13 6 6 6-6 6"],
  chevron: ["m9 6 6 6-6 6"],
};

const SHORTCUTS = [
  {
    key: "blog",
    index: "01",
    title: "博客列表",
    desc: "查看、编辑与发布已有内容",
    hint: "CONTENT",
    to: "/blog/blogList",
    icon: ICON.blog,
  },
  {
    key: "write",
    index: "02",
    title: "写新博客",
    desc: "从空白开始，记录一篇新内容",
    hint: "COMPOSE",
    to: "/blog/blogInfo",
    icon: ICON.write,
  },
  {
    key: "assets",
    index: "03",
    title: "资源管理",
    desc: "集中维护图片与附件素材",
    hint: "ASSETS",
    to: "/assets/assetsList",
    icon: ICON.assets,
  },
  {
    key: "users",
    index: "04",
    title: "用户管理",
    desc: "管理后台账号与访问权限",
    hint: "SYSTEM",
    to: "/system/accountList",
    icon: ICON.users,
  },
];

const STATUS: { label: string; value: string; live?: boolean }[] = [
  { label: "内容服务", value: "运行正常", live: true },
  { label: "当前版本", value: "v1.0" },
  { label: "登录身份", value: "超级管理员" },
  { label: "界面主题", value: "Teal Glass" },
];

const STEPS = [
  { no: "01", title: "创建内容", desc: "在博客模块撰写并发布文章" },
  { no: "02", title: "整理素材", desc: "上传图片与附件，建立资源库" },
  { no: "03", title: "配置权限", desc: "在系统管理中维护账号" },
];

function getGreeting(hour: number) {
  if (hour < 6) return "夜深了";
  if (hour < 11) return "早上好";
  if (hour < 14) return "中午好";
  if (hour < 18) return "下午好";
  return "晚上好";
}

/**
 * 工作台首页：纯前端静态展示，不依赖后端接口。
 * 接入真实数据时，替换 STATUS / 首页统计区的数据来源即可。
 */
export default function Home() {
  const now = new Date();
  const dateText = new Intl.DateTimeFormat("zh-CN", {
    year: "numeric",
    month: "long",
    day: "numeric",
    weekday: "long",
  }).format(now);

  return (
    <div className="home">
      <section className="home-hero" aria-labelledby="home-hero-title">
        <span className="home-watermark" aria-hidden="true">
          OVERVIEW
        </span>

        <div className="home-hero-copy">
          <p className="home-eyebrow">
            <span className="home-eyebrow-dot" aria-hidden="true" />
            WORKSPACE / 工作台
          </p>
          <h1 id="home-hero-title" className="home-title">
            {getGreeting(now.getHours())}，<em>Admin</em>
          </h1>
          <p className="home-sub">
            {dateText} · 内容管理控制台已就绪，今天也从容一点。
          </p>
          <div className="home-hero-actions">
            <Link to="/blog/blogList" className="home-cta">
              进入内容管理
              <Glyph paths={ICON.arrow} className="home-cta-arrow" />
            </Link>
            <Link to="/blog/blogInfo" className="home-cta-quiet">
              写点什么
            </Link>
          </div>
        </div>

        {/* 记忆点：缓慢自转的 teal 轨道环 */}
        <div className="home-orbit" aria-hidden="true">
          <span className="home-orbit-ring home-orbit-ring--outer" />
          <span className="home-orbit-ring home-orbit-ring--inner" />
          <span className="home-orbit-dot" />
          <span className="home-orbit-core">BMS</span>
        </div>
      </section>

      <section className="home-section" aria-labelledby="home-shortcuts-title">
        <div className="home-section-head">
          <h2 id="home-shortcuts-title">快捷入口</h2>
          <span className="home-section-note">QUICK ACCESS · 04</span>
        </div>
        <div className="home-grid">
          {SHORTCUTS.map((item) => (
            <Link key={item.key} to={item.to} className="home-card">
              <span className="home-card-top">
                <span className="home-card-icon">
                  <Glyph paths={item.icon} />
                </span>
                <span className="home-card-index">{item.index}</span>
              </span>
              <h3 className="home-card-title">{item.title}</h3>
              <p className="home-card-desc">{item.desc}</p>
              <span className="home-card-foot">
                <span>{item.hint}</span>
                <Glyph paths={ICON.chevron} className="home-card-arrow" />
              </span>
            </Link>
          ))}
        </div>
      </section>

      <section className="home-lower" aria-label="系统概览">
        <div className="home-panel">
          <div className="home-panel-head">
            <h2>系统状态</h2>
            <span className="home-panel-note">SYSTEM STATUS</span>
          </div>
          <ul className="home-status-list">
            {STATUS.map((row) => (
              <li key={row.label}>
                <span className="home-status-label">
                  {row.live && (
                    <span className="home-status-pulse" aria-hidden="true" />
                  )}
                  {row.label}
                </span>
                <strong>{row.value}</strong>
              </li>
            ))}
          </ul>
        </div>

        <div className="home-panel home-panel--guide">
          <div className="home-panel-head">
            <h2>三步开始</h2>
            <span className="home-panel-note">GET STARTED</span>
          </div>
          <ol className="home-steps">
            {STEPS.map((step) => (
              <li key={step.no}>
                <span className="home-step-no">{step.no}</span>
                <span className="home-step-body">
                  <strong>{step.title}</strong>
                  <span>{step.desc}</span>
                </span>
              </li>
            ))}
          </ol>
        </div>
      </section>
    </div>
  );
}
