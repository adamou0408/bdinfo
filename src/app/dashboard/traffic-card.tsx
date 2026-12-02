"use client";

// 後台首頁「本週流量」卡：讀 /api/traffic/weekly（第一方統計，docs/handoff/owned-traffic.md）。

import { useEffect, useState } from "react";

interface Count {
  key: string;
  count: number;
}
interface Week {
  from: string;
  to: string;
  pageviews: number;
  visitors: number;
  topPages: Count[];
  referrers: Count[];
  utmSources: Count[];
  noteViews: number;
  inquiries: number;
  inquiriesFromNotes: number;
  sites?: SiteWeek[];
}
interface SiteWeek {
  site: string;
  pageviews: number;
  visitors: number;
  inquiries: number;
}
interface Report {
  thisWeek: Week;
  lastWeek: Week;
}

function Delta({ cur, prev }: { cur: number; prev: number }) {
  if (prev === 0 && cur === 0) return null;
  const d = cur - prev;
  const cls = d > 0 ? "text-green-700" : d < 0 ? "text-red-700" : "text-gray-500";
  return <span className={`ml-1 text-xs ${cls}`}>上週 {prev}</span>;
}

function List({ title, rows, empty }: { title: string; rows: Count[]; empty: string }) {
  return (
    <div>
      <h3 className="text-sm font-medium text-gray-700">{title}</h3>
      {rows.length === 0 ? (
        <p className="mt-2 text-sm text-gray-400">{empty}</p>
      ) : (
        <ol className="mt-2 space-y-1 text-sm">
          {rows.slice(0, 5).map((r) => (
            <li key={r.key} className="flex justify-between gap-3">
              <span className="truncate text-gray-700" title={r.key}>{r.key}</span>
              <span className="shrink-0 tabular-nums text-gray-900">{r.count}</span>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}

/** 各網站本週數字（公司共用層：其他網站用 /t.js 與詢問 API 送來）。 */
function Sites({ cur, prev }: { cur: SiteWeek[]; prev: SiteWeek[] }) {
  const prevBy = new Map(prev.map((s) => [s.site, s]));
  const rows = [...cur, ...prev.filter((p) => !cur.some((c) => c.site === p.site)).map((p) => ({ ...p, pageviews: 0, visitors: 0, inquiries: 0 }))];
  return (
    <div className="mt-6">
      <h3 className="text-sm font-medium text-gray-700">各網站</h3>
      {rows.length === 0 ? (
        <p className="mt-2 text-sm text-gray-400">本週還沒有瀏覽</p>
      ) : (
        <div className="mt-2 overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs text-gray-500">
                <th className="py-1 pr-3 font-normal">網站</th>
                <th className="py-1 pr-3 text-right font-normal">訪客</th>
                <th className="py-1 pr-3 text-right font-normal">瀏覽</th>
                <th className="py-1 text-right font-normal">詢問</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => {
                const p = prevBy.get(r.site);
                return (
                  <tr key={r.site} className="border-t border-gray-100">
                    <td className="py-1.5 pr-3 text-gray-700 break-all">{r.site}</td>
                    <td className="py-1.5 pr-3 text-right tabular-nums">
                      {r.visitors}
                      <Delta cur={r.visitors} prev={p?.visitors ?? 0} />
                    </td>
                    <td className="py-1.5 pr-3 text-right tabular-nums">{r.pageviews}</td>
                    <td className="py-1.5 text-right tabular-nums">{r.inquiries}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export function TrafficCard() {
  const [data, setData] = useState<Report | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    fetch("/api/traffic/weekly")
      .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
      .then(setData)
      .catch(() => setFailed(true));
  }, []);

  return (
    <div className="bg-white rounded-lg shadow-sm p-6 mb-8">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="text-lg font-semibold">本週流量</h2>
        {data && (
          <span className="text-xs text-gray-500">
            {data.thisWeek.from} – {data.thisWeek.to}（台北時間）
          </span>
        )}
      </div>
      {failed && <p className="mt-4 text-sm text-red-700">讀不到流量資料，請稍後再試。</p>}
      {!data && !failed && <p className="mt-4 text-gray-400">載入中...</p>}
      {data && (
        <>
          <div className="mt-4 grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { label: "訪客", cur: data.thisWeek.visitors, prev: data.lastWeek.visitors },
              { label: "瀏覽頁數", cur: data.thisWeek.pageviews, prev: data.lastWeek.pageviews },
              { label: "文章瀏覽", cur: data.thisWeek.noteViews, prev: data.lastWeek.noteViews },
              { label: "文章帶來的詢問", cur: data.thisWeek.inquiriesFromNotes, prev: data.lastWeek.inquiriesFromNotes },
            ].map((m) => (
              <div key={m.label} className="rounded-md bg-gray-50 p-3">
                <div className="text-2xl font-bold text-blue-600 tabular-nums">{m.cur}</div>
                <div className="mt-1 text-xs text-gray-500">
                  {m.label}
                  <Delta cur={m.cur} prev={m.prev} />
                </div>
              </div>
            ))}
          </div>
          <Sites cur={data.thisWeek.sites ?? []} prev={data.lastWeek.sites ?? []} />
          <div className="mt-6 grid gap-6 md:grid-cols-3">
            <List title="熱門頁面" rows={data.thisWeek.topPages} empty="本週還沒有瀏覽" />
            <List title="來源網域" rows={data.thisWeek.referrers} empty="本週還沒有瀏覽" />
            <List title="utm_source" rows={data.thisWeek.utmSources} empty="本週沒有帶 utm 的連結" />
          </div>
          <p className="mt-4 text-xs text-gray-400">
            本週詢問共 {data.thisWeek.inquiries} 則。訪客 = 每天不重複訪客加總，不跨日追蹤；已排除明顯的機器人。
          </p>
        </>
      )}
    </div>
  );
}
