import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { lintCopy } from "@/services/content-generator";

const DIR = join(__dirname, "../../docs/outreach/land");
const docs = readdirSync(DIR).filter((f) => f.endsWith(".md"));

describe("docs/outreach/land", () => {
  it("has the expected documents", () => {
    expect(docs.sort()).toEqual(["README.md", "online-precheck-draft.md", "privacy-notice.md", "product-onepager.md", "targeting.md"]);
  });

  it.each(docs)("%s passes the copy lint", (f) => {
    expect(lintCopy(readFileSync(join(DIR, f), "utf8"))).toEqual([]);
  });

  it("keeps the exported lead list out of git", () => {
    expect(readdirSync(DIR).some((f) => f.endsWith(".csv"))).toBe(false);
    const ignore = readFileSync(join(__dirname, "../../.gitignore"), "utf8").split(/\r?\n/);
    expect(ignore).toContain("out/");
  });
});
