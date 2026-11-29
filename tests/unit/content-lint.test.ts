import { lintCopy } from "@/services/content-generator";

describe("lintCopy", () => {
  it("passes clean, factual copy", () => {
    expect(lintCopy("月底對帳要三天？先盤點流程，再決定要不要上系統。")).toEqual([]);
  });
  it("flags hype words, emoji overload and unsourced percentages", () => {
    const w = lintCopy("用 AI 賦能工廠，效率提升 45% 🚀🔥");
    expect(w.join()).toContain("賦能");
    expect(w.join()).toContain("emoji");
    expect(w.join()).toContain("百分比");
  });
});
