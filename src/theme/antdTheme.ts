import type { ThemeConfig } from "antd";

/**
 * 全局 antd 主题 —— 与 BasicLayout / Sidebar 的 teal 玻璃体系同源。
 *
 * 系统色板参考：
 *   --bl-ink       #102421  主文字
 *   --bl-muted     #5c7a75  次要文字
 *   --bl-accent    #0d9488  工作区强调色（teal-600）
 *   --sb-accent    #2dd4bf  深色侧栏上的亮 teal
 *   通知红点        #e11d48
 *   页面浅青绿背景  #eef5f3 / #f7faf9 / #e6f0ee
 *
 * 改这里即可统一所有 antd 组件（Button / Table / Form / Input / Switch /
 * Popconfirm / Modal / Pagination ...），无需在每个页面单独写样式。
 */
export const antdTheme: ThemeConfig = {
  token: {
    // 主色取 teal-700：比工作区强调色 #0d9488 深一档，保证白字按钮与链接
    // 在浅色玻璃卡片上有 4.5:1 以上对比；hover 时 antd 自动提亮回 teal 色阶。
    colorPrimary: "#0f766e",
    colorInfo: "#0d9488",
    colorSuccess: "#14b8a6",
    colorWarning: "#d97706",
    colorError: "#e11d48",

    // 文字与描边：去掉 antd 默认的「纯黑 + 蓝灰」，换成青绿灰阶
    colorText: "#102421",
    colorTextSecondary: "#5c7a75",
    colorTextTertiary: "#7ea49d",
    colorTextQuaternary: "#a3c2bd",
    colorBorder: "#dce9e6",
    colorBorderSecondary: "#eaf3f0",
    colorBgLayout: "#f2f8f6",
    colorBgContainer: "#ffffff",
    colorBgElevated: "#ffffff",

    // 圆角向玻璃卡片（16/18px）与侧栏菜单（10px）靠拢，默认 6px 偏尖
    borderRadius: 10,
    borderRadiusLG: 16,
    borderRadiusSM: 8,

    // 聚焦光晕也要 teal，别留默认蓝
    controlOutline: "rgba(13, 148, 136, 0.12)",
  },
  components: {
    Button: {
      controlHeight: 36,
      fontWeight: 500,
      primaryShadow: "0 6px 16px -8px rgba(13, 148, 136, 0.55)",
    },
    Table: {
      headerBg: "#f2f8f6",
      headerColor: "#102421",
      headerSplitColor: "transparent",
      rowHoverBg: "#f0faf7",
      borderColor: "#e6f0ed",
    },
    Input: {
      activeShadow: "0 0 0 2px rgba(13, 148, 136, 0.12)",
    },
  },
};
