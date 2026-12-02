import { PRODUCT_LINES, ALL_WORKS } from "@/content/site";
import { lintCopy } from "@/services/content-generator";

describe("public portfolio content", () => {
  it("groups works by product line, land/scrivener first", () => {
    expect(PRODUCT_LINES.map((l) => l.title)).toEqual(["地政／代書", "傳產網站與數據", "中小企業產品", "AI 應用"]);
    for (const line of PRODUCT_LINES) expect(line.works.length).toBeGreaterThan(0);
  });

  it("lists emo as a live AI application with its demo URL", () => {
    const ai = PRODUCT_LINES.find((l) => l.id === "ai")!;
    const emo = ai.works.find((w) => w.link?.href === "https://emo.aixmoment.com");
    expect(emo?.status).toBe("已上線");
  });

  it("keeps copy factual: no hype words, no unsourced numbers", () => {
    for (const w of ALL_WORKS) {
      const text = [w.title, w.what, w.note ?? ""].join(" ");
      expect({ title: w.title, warnings: lintCopy(text) }).toEqual({ title: w.title, warnings: [] });
    }
  });

  it("uses https demo links on aixmoment.com only", () => {
    for (const w of ALL_WORKS) {
      if (w.link) expect(w.link.href).toMatch(/^https:\/\/([a-z0-9-]+\.)?aixmoment\.com(\/|$)/);
    }
  });

  it("excludes works that must not appear publicly", () => {
    const all = JSON.stringify(PRODUCT_LINES).toLowerCase();
    for (const banned of ["投資", "股票", "signoff", "text2data"]) expect(all).not.toContain(banned);
  });
});

describe("FAQ pricing", () => {
  it("states the tax-inclusive starting price in the cost answer", () => {
    const { FAQ } = require("@/content/site");
    const cost = FAQ.find((f: { q: string }) => f.q.includes("費用怎麼算"));
    expect(cost.a).toBe("單一流程工具 15 萬元起（含稅，含安裝與教育訓練），實際依範圍而定。盤點後會給你書面的範圍、時程和固定報價，不會用模糊的人天計價。");
  });
});
