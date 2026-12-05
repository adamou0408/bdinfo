// 給一般上班族看的 /notes 文章（frontmatter audience: emo）結尾用的區塊：取代 NotAFit，
// 因為這些讀者不是 biz 接案的對象，不顯示 biz 起價與「哪些情況不適合找我們」。
// 只有一個行動呼籲：去心靈健身房（emo.aixmoment.com）練一次，用 ?situation= 預填文章的情境。
// 心靈健身房的說法（免費、不用註冊、對話不存在伺服器）改了的話，這裡要一起改。

const EMO_URL = "https://emo.aixmoment.com/";

export function emoCtaHref(situation: string, campaign?: string | null): string {
  // 用 encodeURIComponent（空白編成 %20，不是 +），心靈健身房讀 situation 時不用另外處理 +。
  const params: [string, string][] = [
    ["situation", situation],
    ["utm_source", "biz"],
    ["utm_medium", "article"],
    ["utm_campaign", campaign || "emo-season"],
  ];
  return `${EMO_URL}?${params.map(([k, v]) => `${k}=${encodeURIComponent(v)}`).join("&")}`;
}

export function EmoCta({ situation, campaign }: { situation: string; campaign?: string | null }) {
  return (
    <section className="mt-12 rounded-xl bg-brand-50 p-6 ring-1 ring-brand-100" aria-labelledby="emo-cta">
      <h2 id="emo-cta" className="font-semibold text-ink-900">
        知道要說什麼，和說得出口是兩回事
      </h2>
      <p className="mt-3 text-sm leading-relaxed text-ink-700">
        詔雲的「心靈健身房」是免費的對話練習網站：選好跟誰談、談什麼，AI 扮演對方陪你練一次，練完有回饋和一張開口小抄。不用註冊，對話不存在伺服器。下面的按鈕已經幫你填好這篇的情境。
      </p>
      <a
        href={emoCtaHref(situation, campaign)}
        className="mt-4 inline-block rounded-md bg-brand-700 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-900"
      >
        先跟 AI 練一次
      </a>
    </section>
  );
}
