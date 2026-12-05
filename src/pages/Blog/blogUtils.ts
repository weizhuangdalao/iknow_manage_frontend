import type { BlogItem } from "@/services/apis/blog";

/**
 * 正文存的是 WangEditor 产出的 HTML。列表摘要、字数、空内容判断都需要
 * 纯文本，这里把段落标签换成换行，避免 <p>hello</p><p>world</p> 粘成一行。
 */
export function htmlToPlainText(input?: string | null): string {
  if (!input) return "";
  return input
    .replace(/<style[\s\S]*?<\/style>/gi, "")
    .replace(/<script[\s\S]*?<\/script>/gi, "")
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<li[^>]*>/gi, "• ")
    .replace(/<\/(p|div|li|h[1-6]|blockquote|tr|section)>/gi, "\n")
    .replace(/<[^>]+>/g, "")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/[ \t]+\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

/** 纯文本转义，避免历史纯文本正文里的 < > & 被当成标签 */
function escapeHtml(text: string) {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/**
 * 统一成编辑器能识别的 HTML：
 * 新数据本来就是 HTML，原样返回；历史纯文本（没有块级标签）按空行拆成段落，
 * 否则塞进编辑器后换行会全部丢失，看起来像一整段。
 */
export function normalizeRichText(input?: string | null): string {
  const raw = (input ?? "").trim();
  if (!raw) return "";
  if (
    /<\/?(p|div|h[1-6]|ul|ol|li|blockquote|pre|table|img|section|figure)\b/i.test(
      raw,
    )
  ) {
    return raw;
  }
  return raw
    .split(/\n{2,}/)
    .map((block) => `<p>${escapeHtml(block).replace(/\n/g, "<br>")}</p>`)
    .join("");
}

/** 渲染前做一次轻量清洗：去掉脚本、内联事件和 javascript: 链接 */
export function sanitizeHtml(input?: string | null): string {
  if (!input) return "";
  return input
    .replace(/<(script|style|iframe|object|embed)[\s\S]*?<\/\1>/gi, "")
    .replace(/<(script|style|iframe|object|embed)[^>]*\/?>/gi, "")
    .replace(/\son\w+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, "")
    .replace(/\s(href|src)\s*=\s*("|')\s*javascript:[^"']*\2/gi, "");
}

/** 去掉标签和空白后的字数（中英文都按字符计） */
export function richTextLength(input?: string | null): number {
  return htmlToPlainText(input).replace(/\s+/g, "").length;
}

/** 正文是否为空：编辑器清空后残留的 <p><br></p> 也算空 */
export function isRichTextEmpty(input?: string | null): boolean {
  return richTextLength(input) === 0;
}

/** 单行纯文本（列表摘要用） */
export function stripHtml(input?: string | null): string {
  return htmlToPlainText(input).replace(/\s+/g, " ").trim();
}

/** 列表里展示的摘要：优先用后端 summary，否则从正文截一段 */
export function excerptOf(blog: BlogItem, max = 90): string {
  const base = blog.summary?.trim() || stripHtml(blog.content);
  if (!base) return "";
  return base.length > max ? `${base.slice(0, max)}…` : base;
}

/** 正文纯文本（预览用，保留段落换行） */
export function plainContent(blog: BlogItem, max = 4000): string {
  const text = htmlToPlainText(blog.content);
  return text.length > max ? `${text.slice(0, max)}…` : text;
}

/**
 * 后端返回的时间不带时区（"2026-12-04T19:15:35"），且 created_at 由 MySQL
 * CURRENT_TIMESTAMP 填充，本身就是服务器本地时间。因此这里只做格式化，
 * 不做时区换算——换算反而会多/少 8 小时。
 */
/** 后端时间 → "YYYY-MM-DD HH:mm" */
export function formatDateTime(value?: string | null): string {
  if (!value) return "";
  const text = value.trim().replace("T", " ");
  return text.length >= 16 ? text.slice(0, 16) : text;
}

/** 列表用的短日期：同一年只显示月日 */
export function formatShortDate(value?: string | null): string {
  const full = formatDateTime(value);
  if (!full) return "";
  const year = new Date().getFullYear().toString();
  return full.startsWith(year) ? full.slice(5) : full.slice(0, 10);
}

/** 每页条数，列表与分页共用 */
export const BLOG_PAGE_SIZE = 10;

export const PUBLISH_FILTERS = [
  { label: "全部状态", value: "all" },
  { label: "已发布", value: "published" },
  { label: "草稿", value: "draft" },
] as const;

export type PublishFilter = (typeof PUBLISH_FILTERS)[number]["value"];
