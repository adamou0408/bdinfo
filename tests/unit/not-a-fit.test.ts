// 文章結尾共用區塊：3 點不適合的情況、一個行動呼籲、沒定預算時不出現佔位字。
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { NotAFit, notAFitReasons } from "@/components/site/not-a-fit";

describe("NotAFit", () => {
  it("lists exactly 3 reasons and one call to action pointing at the form with the campaign", () => {
    const html = renderToStaticMarkup(createElement(NotAFit, { campaign: "land-online" }));
    expect(html.match(/<li/g)).toHaveLength(3);
    expect(html.match(/<a /g)).toHaveLength(1);
    expect(html).toContain('href="/?utm_campaign=land-online#contact"');
    expect(html).toContain("哪些情況不適合找我們");
  });

  it("without a campaign links straight to the form", () => {
    expect(renderToStaticMarkup(createElement(NotAFit, {}))).toContain('href="/#contact"');
  });

  it("never shows a placeholder; uses the budget once it is set", () => {
    const text = notAFitReasons(null).map((r) => r.title + r.detail).join("");
    expect(text).not.toMatch(/待補|\{\{/);
    expect(notAFitReasons(30000)[1].title).toBe("預算在 30,000 元以下的一次性小改");
  });
});
