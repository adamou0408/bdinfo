// 給團購主看的 /notes 文章（frontmatter audience: host）結尾用的區塊：取代 NotAFit，
// 因為 biz 的起價與「不適合找我們」是寫給委託開發的老闆，不是團主。
// 條件以 tuan.aixmoment.com/founding-hosts 的公開內容為準，改那頁時這裡要一起改。

const FOUNDING_HOSTS_URL = "https://tuan.aixmoment.com/founding-hosts";

export function hostCtaHref(campaign?: string | null): string {
  const q = new URLSearchParams({ utm_source: "biz", utm_medium: "article" });
  if (campaign) q.set("utm_campaign", campaign);
  return `${FOUNDING_HOSTS_URL}?${q.toString()}`;
}

export function HostCta({ campaign }: { campaign?: string | null }) {
  return (
    <section className="mt-12 rounded-xl bg-brand-50 p-6 ring-1 ring-brand-100" aria-labelledby="host-cta">
      <h2 id="host-cta" className="font-semibold text-ink-900">
        想有人陪你檢查第一檔？
      </h2>
      <p className="mt-3 text-sm leading-relaxed text-ink-700">
        詔雲的團購服務「團圓」正在招募首批 10 位團主，審核制、依申請順序。通過後，開第一團前詔雲會用這份清單陪你做一次開團前檢核；前 3 團免平台費（2027 年 11 月 29 日前開團有效）。還沒找好廠商也能申請。
      </p>
      <a
        href={hostCtaHref(campaign)}
        className="mt-4 inline-block rounded-md bg-brand-700 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-900"
      >
        看首批團主招募
      </a>
    </section>
  );
}
