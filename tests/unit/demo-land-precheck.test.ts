// 示範頁 /demo/land-precheck：虛構資料的核對結果要有紅、黃、綠三種，讓畫面示範得到。

import { crossCheck, demoResults, fraction, DEMO_SEALS } from "@/content/demo-land-precheck";
import { lintCopy } from "@/services/content-generator";

describe("land precheck demo", () => {
  it("parses fractions", () => {
    expect(fraction("1/2")).toBe(0.5);
    expect(fraction("1/0")).toBeNull();
    expect(fraction("abc")).toBeNull();
  });

  it("marks same values green, missing yellow, different red", () => {
    expect(crossCheck({ key: "a", label: "A", values: { apply: "x", contract: "x" } }).light).toBe("green");
    expect(crossCheck({ key: "a", label: "A", values: { apply: "x", contract: null } }).light).toBe("yellow");
    expect(crossCheck({ key: "a", label: "A", values: { apply: "x", contract: "y" } }).light).toBe("red");
  });

  it("shows every light in the demo", () => {
    const byKey = Object.fromEntries(demoResults().map((r) => [r.key, r.light]));
    expect(byKey).toEqual({ buyer: "green", seller: "red", parcel: "green", share: "red", "contract-date": "yellow" });
    expect(DEMO_SEALS.map((s) => s.light)).toContain("yellow");
  });

  it("follows the copy rules", () => {
    const text = JSON.stringify({ r: demoResults(), s: DEMO_SEALS });
    expect(lintCopy(text)).toEqual([]);
  });
});
