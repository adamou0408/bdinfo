// 文章區 /notes 的資料來源：src/content/notes/*.md（建置時讀取，不需要資料庫）。
// 新增一篇 = 新增一個 .md 檔。格式與步驟見 docs/handoff/owned-traffic.md。
//
// frontmatter（--- 之間，一行一個欄位）：
//   title: 標題
//   description: 一句摘要（列表與搜尋結果用，120 字內）
//   date: 2026-11-29
//   tags: [報價, 文件管理]
//   line: general | land | web-data | smb | ai   （產品線；general = 傳產實務）

import fs from "fs";
import path from "path";
import { PRODUCT_LINES } from "@/content/site";

export const NOTES_DIR = path.join(process.cwd(), "src", "content", "notes");

export const NOTE_LINES: Record<string, string> = {
  general: "傳產實務",
  ...Object.fromEntries(PRODUCT_LINES.map((l) => [l.id, l.title])),
};

export interface Note {
  slug: string;
  title: string;
  description: string;
  date: string;
  tags: string[];
  line: string;
  lineLabel: string;
  body: string;
}

export function parseFrontmatter(src: string): { data: Record<string, string | string[]>; body: string } {
  const m = /^---\n([\s\S]*?)\n---\n?([\s\S]*)$/.exec(src.replace(/\r\n/g, "\n"));
  if (!m) throw new Error("缺少 frontmatter（檔案開頭要有 --- 包起來的欄位）");
  const data: Record<string, string | string[]> = {};
  for (const line of m[1].split("\n")) {
    if (!line.trim()) continue;
    const kv = /^([a-zA-Z_]+):\s*(.*)$/.exec(line);
    if (!kv) throw new Error(`frontmatter 看不懂這一行：${line}`);
    const v = kv[2].trim();
    const list = /^\[(.*)\]$/.exec(v);
    data[kv[1]] = list
      ? list[1].split(",").map((s) => s.trim().replace(/^["']|["']$/g, "")).filter(Boolean)
      : v.replace(/^["']|["']$/g, "");
  }
  return { data, body: m[2].trim() };
}

export function parseNote(slug: string, src: string): Note {
  if (!/^[a-z0-9-]+$/.test(slug)) throw new Error(`${slug}：檔名只能用小寫英數與 -`);
  const { data, body } = parseFrontmatter(src);
  const str = (k: string) => {
    const v = data[k];
    if (typeof v !== "string" || !v) throw new Error(`${slug}：缺少 ${k}`);
    return v;
  };
  const date = str("date");
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) throw new Error(`${slug}：date 要寫成 YYYY-MM-DD`);
  const line = str("line");
  if (!NOTE_LINES[line]) throw new Error(`${slug}：line 只能是 ${Object.keys(NOTE_LINES).join("、")}`);
  const tags = Array.isArray(data.tags) ? data.tags : [];
  return { slug, title: str("title"), description: str("description"), date, tags, line, lineLabel: NOTE_LINES[line], body };
}

let cache: Note[] | null = null;

/** 全部文章，新的在前。 */
export function getAllNotes(dir: string = NOTES_DIR): Note[] {
  if (cache && dir === NOTES_DIR) return cache;
  const notes = fs
    .readdirSync(dir)
    .filter((f) => f.endsWith(".md"))
    .map((f) => parseNote(f.replace(/\.md$/, ""), fs.readFileSync(path.join(dir, f), "utf8")))
    .sort((a, b) => b.date.localeCompare(a.date) || a.slug.localeCompare(b.slug));
  if (dir === NOTES_DIR && process.env.NODE_ENV === "production") cache = notes;
  return notes;
}

export function getNote(slug: string): Note | null {
  return getAllNotes().find((n) => n.slug === slug) ?? null;
}
