// 文章區：Markdown 轉換安全、frontmatter 驗證、首批文章的文案規則。

import { getAllNotes, getDraftNotes, parseNote, NOTE_LINES } from "@/content/notes";
import { renderMarkdown, plainLength } from "@/lib/markdown";
import { lintCopy } from "@/services/content-generator";
import { hostCtaHref } from "@/components/site/host-cta";

describe("renderMarkdown", () => {
  it("renders the supported syntax", () => {
    const html = renderMarkdown("## 標題\n\n一段**粗體**和[連結](/notes)。\n\n- 甲\n- 乙\n\n1. 一\n2. 二\n\n> 引言");
    expect(html).toContain("<h2>標題</h2>");
    expect(html).toContain("<strong>粗體</strong>");
    expect(html).toContain('<a href="/notes">連結</a>');
    expect(html).toContain("<ul><li>甲</li><li>乙</li></ul>");
    expect(html).toContain("<ol><li>一</li><li>二</li></ol>");
    expect(html).toContain("<blockquote>");
  });
  it("escapes raw HTML and refuses unsafe links", () => {
    const html = renderMarkdown('<script>alert(1)</script>\n\n[x](javascript:alert(1)) [y](http://plain.example)');
    expect(html).not.toContain("<script>");
    expect(html).toContain("&lt;script&gt;");
    expect(html).not.toContain("javascript:");
    expect(html).not.toContain('href="http://');
  });
});

describe("parseNote", () => {
  const ok = "---\ntitle: T\ndescription: D\ndate: 2026-11-29\ntags: [a, b]\nline: land\n---\n本文";
  it("reads frontmatter", () => {
    const n = parseNote("a-b", ok);
    expect(n).toMatchObject({ title: "T", tags: ["a", "b"], line: "land", lineLabel: NOTE_LINES.land, body: "本文" });
  });
  it("rejects bad slugs, dates and product lines", () => {
    expect(() => parseNote("A_B", ok)).toThrow();
    expect(() => parseNote("a", ok.replace("2026-11-29", "11/29"))).toThrow(/date/);
    expect(() => parseNote("a", ok.replace("line: land", "line: other"))).toThrow(/line/);
    expect(() => parseNote("a", "沒有 frontmatter")).toThrow();
  });
});

describe("published notes", () => {
  const notes = getAllNotes();
  // 不寫客戶、機關、競品、任職公司。
  const FORBIDDEN = ["地政局", "客戶名單", "成功案例", "競品"];

  it("has the first six articles", () => {
    expect(notes.length).toBeGreaterThanOrEqual(6);
    expect(new Set(notes.map((n) => n.slug)).size).toBe(notes.length);
  });

  it.each(getAllNotes().map((n) => [n.slug, n] as const))("%s follows the copy rules", (_slug, n) => {
    const text = `${n.title}\n${n.description}\n${n.body}`;
    expect(lintCopy(text)).toEqual([]);
    const len = plainLength(n.body);
    expect(len).toBeGreaterThanOrEqual(600);
    expect(len).toBeLessThanOrEqual(1000);
    expect(n.description.length).toBeLessThanOrEqual(120);
    for (const w of FORBIDDEN) expect(text).not.toContain(w);
    // 連結只能連到自己的網站，或當來源引用的政府網站（gov.tw）
    for (const m of Array.from(n.body.matchAll(/\]\(([^)]+)\)/g)))
      expect(m[1]).toMatch(/^(\/|#|https:\/\/([a-z0-9-]+\.)*(aixmoment\.com|gov\.tw)\/)/);
  });

  it("land notes stay practical: the product gets one sentence at most", () => {
    for (const n of notes.filter((x) => x.line === "land")) {
      const productSentences = n.body.split(/[。\n]/).filter((s) => /系統/.test(s) && /我們/.test(s));
      expect({ slug: n.slug, count: productSentences.length }).toEqual({ slug: n.slug, count: 1 });
      expect(n.body).toContain("以承辦的地政事務所");
    }
  });
});

describe("draft notes", () => {
  const drafts = getDraftNotes();
  const FORBIDDEN = ["地政局", "客戶名單", "成功案例", "競品", "合夥"];

  it("parses draft and campaign", () => {
    const n = parseNote("a", "---\ntitle: T\ndescription: D\ndate: 2026-11-29\nline: land\ndraft: true\ncampaign: land-online\n---\n本文");
    expect(n).toMatchObject({ draft: true, campaign: "land-online" });
    expect(parseNote("a", "---\ntitle: T\ndescription: D\ndate: 2026-11-29\nline: land\n---\n本文").draft).toBe(false);
    expect(() => parseNote("a", "---\ntitle: T\ndescription: D\ndate: 2026-11-29\nline: land\ndraft: yes\n---\n本文")).toThrow(/draft/);
  });

  it("keeps drafts out of the published list (no page, no sitemap, no homepage)", () => {
    expect(drafts.map((n) => n.slug)).toContain("online-filing-precheck");
    const published = new Set(getAllNotes().map((n) => n.slug));
    for (const d of drafts) expect(published.has(d.slug)).toBe(false);
  });

  it.each(drafts.map((n) => [n.slug, n] as const))("%s follows the copy rules", (_slug, n) => {
    const text = `${n.title}\n${n.description}\n${n.body}`;
    expect(lintCopy(text)).toEqual([]);
    expect(n.description.length).toBeLessThanOrEqual(120);
    expect(plainLength(n.body)).toBeLessThanOrEqual(1600);
    for (const w of FORBIDDEN) expect(text).not.toContain(w);
    // 草稿可以引用政府公開資料當來源，其他外部連結不行
    for (const m of Array.from(n.body.matchAll(/\]\(([^)]+)\)/g)))
      expect(m[1]).toMatch(/^(\/|#|https:\/\/([a-z0-9-]+\.)*(aixmoment\.com|gov\.tw|gov\.taipei)\/?)/);
  });
});

describe("host audience notes", () => {
  it("parses audience: host and rejects other values", () => {
    const base = "---\ntitle: T\ndescription: D\ndate: 2026-12-03\nline: tuan\naudience: host\n---\n本文";
    expect(parseNote("a", base)).toMatchObject({ line: "tuan", lineLabel: "團購主實務", audience: "host" });
    expect(parseNote("a", base.replace("audience: host\n", "")).audience).toBeUndefined();
    expect(() => parseNote("a", base.replace("audience: host", "audience: boss"))).toThrow(/audience/);
  });
  it("links the host CTA to the founding-hosts page with utm", () => {
    expect(hostCtaHref("host-checklist")).toBe("https://tuan.aixmoment.com/founding-hosts?utm_source=biz&utm_medium=article&utm_campaign=host-checklist");
  });
});
