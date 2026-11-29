// 名單詳情：看聯絡方式、改管道階段、記一筆互動。
// API：GET/PATCH /api/leads/[id]、POST /api/leads/[id]/interactions。

"use client";

import { useSession } from "next-auth/react";
import { useCallback, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { STAGE_LABELS, STAGE_COLORS, INTERACTION_LABELS, SOURCE_LABELS } from "@/lib/lead-labels";

interface Interaction {
  id: string;
  type: string;
  channel: string | null;
  summary: string | null;
  result: string | null;
  createdAt: string;
}

interface LeadDetail {
  id: string;
  companyName: string;
  industry: string | null;
  scale: string | null;
  source: string;
  sourceUrl: string | null;
  digitalMaturity: string | null;
  pipelineStage: string;
  tags: string[];
  contactInfo: Record<string, unknown> | null;
  lastInteractionAt: string | null;
  expiresAt: string | null;
  createdAt: string;
  interactions: Interaction[];
}

const CONTACT_LABELS: Record<string, string> = {
  address: "地址",
  fax: "傳真",
  phone: "電話",
  email: "Email",
  note: "備註",
};

const fmtDate = (s: string | null) => (s ? new Date(s).toLocaleDateString("zh-TW") : "-");
const fmtDateTime = (s: string) =>
  new Date(s).toLocaleString("zh-TW", { dateStyle: "short", timeStyle: "short" });

export default function LeadDetailPage() {
  const { status } = useSession();
  const router = useRouter();
  const { id } = useParams<{ id: string }>();
  const [lead, setLead] = useState<LeadDetail | null>(null);
  const [loadError, setLoadError] = useState("");
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [form, setForm] = useState({ type: "call", channel: "", summary: "", result: "" });

  useEffect(() => {
    if (status === "unauthenticated") router.push("/login");
  }, [status, router]);

  const load = useCallback(async () => {
    const res = await fetch(`/api/leads/${id}`);
    if (res.ok) {
      setLead((await res.json()).data);
      setLoadError("");
    } else {
      setLoadError(res.status === 404 ? "找不到這筆名單，可能已經刪除。" : "讀取失敗，請重新整理。");
    }
  }, [id]);

  useEffect(() => {
    if (status === "authenticated") load();
  }, [status, load]);

  async function changeStage(stage: string) {
    if (!lead || stage === lead.pipelineStage) return;
    setSaving(true);
    setMessage("");
    const res = await fetch(`/api/leads/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ pipeline_stage: stage }),
    });
    setSaving(false);
    if (res.ok) {
      setMessage(`階段已改成「${STAGE_LABELS[stage]}」`);
      await load();
    } else setMessage("階段沒有改成功，請再試一次。");
  }

  async function addInteraction(e: React.FormEvent) {
    e.preventDefault();
    if (!form.summary.trim()) {
      setMessage("請寫一句發生了什麼事。");
      return;
    }
    setSaving(true);
    setMessage("");
    const body = Object.fromEntries(Object.entries(form).filter(([, v]) => v.trim() !== ""));
    const res = await fetch(`/api/leads/${id}/interactions`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    setSaving(false);
    if (res.ok) {
      setForm({ type: form.type, channel: "", summary: "", result: "" });
      setMessage("已記下這筆互動。");
      await load();
    } else setMessage("沒有存成功，請再試一次。");
  }

  if (status !== "authenticated") return null;

  const city = lead?.tags.find((t) => t.startsWith("city:"))?.slice(5);
  const guild = lead?.tags.find((t) => t.startsWith("guild:"))?.slice(6);
  const hasPersonalName = lead?.tags.includes("personal-name");

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-4xl mx-auto px-4 py-4 flex items-center gap-4">
          <Link href="/dashboard/leads" className="text-gray-500 hover:text-gray-700 shrink-0">
            ← 名單
          </Link>
          <h1 className="text-lg font-bold text-gray-900 truncate">{lead?.companyName ?? "名單詳情"}</h1>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-6 space-y-6">
        {loadError && <p className="bg-red-50 text-red-700 rounded-md p-4">{loadError}</p>}
        {!lead && !loadError && <p className="text-gray-400">載入中...</p>}

        {lead && (
          <>
            <section className="bg-white rounded-lg shadow-sm p-5">
              <div className="flex flex-wrap items-center gap-2 mb-4">
                <span className={`px-2 py-1 rounded-full text-xs ${STAGE_COLORS[lead.pipelineStage] ?? ""}`}>
                  {STAGE_LABELS[lead.pipelineStage] ?? lead.pipelineStage}
                </span>
                {lead.industry && <span className="px-2 py-1 rounded-full text-xs bg-gray-100 text-gray-700">{lead.industry}</span>}
                {city && <span className="px-2 py-1 rounded-full text-xs bg-gray-100 text-gray-700">{city}</span>}
              </div>
              <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-3 text-sm">
                {lead.contactInfo &&
                  Object.entries(lead.contactInfo).map(([k, v]) => (
                    <div key={k}>
                      <dt className="text-gray-500">{CONTACT_LABELS[k] ?? k}</dt>
                      <dd className="text-gray-900 break-words">{String(v)}</dd>
                    </div>
                  ))}
                {!lead.contactInfo && (
                  <div>
                    <dt className="text-gray-500">聯絡方式</dt>
                    <dd className="text-gray-400">沒有資料</dd>
                  </div>
                )}
                <div>
                  <dt className="text-gray-500">規模</dt>
                  <dd className="text-gray-900">{lead.scale ?? "-"}</dd>
                </div>
                {guild && (
                  <div>
                    <dt className="text-gray-500">所屬公會</dt>
                    <dd className="text-gray-900">{guild}</dd>
                  </div>
                )}
                <div>
                  <dt className="text-gray-500">資料來源</dt>
                  <dd className="text-gray-900">
                    {lead.sourceUrl ? (
                      <a href={lead.sourceUrl} target="_blank" rel="noreferrer" className="text-blue-600 hover:underline">
                        {SOURCE_LABELS[lead.source] ?? lead.source}
                      </a>
                    ) : (
                      SOURCE_LABELS[lead.source] ?? lead.source
                    )}
                  </dd>
                </div>
                <div>
                  <dt className="text-gray-500">取得日／最後往來／保存到</dt>
                  <dd className="text-gray-900">
                    {fmtDate(lead.createdAt)}／{fmtDate(lead.lastInteractionAt)}／{fmtDate(lead.expiresAt)}
                  </dd>
                </div>
              </dl>
              {hasPersonalName && (
                <p className="mt-4 text-xs text-amber-800 bg-amber-50 rounded-md p-3">
                  名稱含有人名。第一次聯絡時請附上個資告知（docs/outreach/land/privacy-notice.md）。
                </p>
              )}
            </section>

            <section className="bg-white rounded-lg shadow-sm p-5">
              <h2 className="font-semibold mb-3">管道階段</h2>
              <div className="flex flex-wrap gap-2">
                {Object.entries(STAGE_LABELS).map(([k, v]) => (
                  <button
                    key={k}
                    type="button"
                    disabled={saving}
                    onClick={() => changeStage(k)}
                    aria-pressed={lead.pipelineStage === k}
                    className={`px-3 py-2 rounded-md text-sm border min-h-[40px] ${
                      lead.pipelineStage === k
                        ? "bg-blue-600 text-white border-blue-600"
                        : "bg-white text-gray-700 border-gray-300 hover:border-blue-400"
                    } disabled:opacity-60`}
                  >
                    {v}
                  </button>
                ))}
              </div>
              <p className="mt-2 text-xs text-gray-500">改階段會自動記一筆備註，並更新最後往來日期。</p>
            </section>

            <section className="bg-white rounded-lg shadow-sm p-5">
              <h2 className="font-semibold mb-3">記一筆互動</h2>
              <form onSubmit={addInteraction} className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <label className="text-sm">
                  <span className="text-gray-600">方式</span>
                  <select
                    value={form.type}
                    onChange={(e) => setForm({ ...form, type: e.target.value })}
                    className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-md"
                  >
                    {Object.entries(INTERACTION_LABELS).map(([k, v]) => (
                      <option key={k} value={k}>{v}</option>
                    ))}
                  </select>
                </label>
                <label className="text-sm">
                  <span className="text-gray-600">管道（選填）</span>
                  <input
                    value={form.channel}
                    onChange={(e) => setForm({ ...form, channel: e.target.value })}
                    placeholder="例如：合夥人拜訪、公會轉介"
                    className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-md"
                  />
                </label>
                <label className="text-sm sm:col-span-2">
                  <span className="text-gray-600">發生了什麼事</span>
                  <textarea
                    value={form.summary}
                    onChange={(e) => setForm({ ...form, summary: e.target.value })}
                    rows={3}
                    className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-md"
                  />
                </label>
                <label className="text-sm sm:col-span-2">
                  <span className="text-gray-600">結果／下一步（選填）</span>
                  <input
                    value={form.result}
                    onChange={(e) => setForm({ ...form, result: e.target.value })}
                    className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-md"
                  />
                </label>
                <div className="sm:col-span-2 flex flex-wrap items-center gap-3">
                  <button
                    type="submit"
                    disabled={saving}
                    className="px-4 py-2 bg-blue-600 text-white rounded-md text-sm hover:bg-blue-700 disabled:opacity-60"
                  >
                    {saving ? "儲存中..." : "記下來"}
                  </button>
                  {message && <span role="status" className="text-sm text-gray-600">{message}</span>}
                </div>
              </form>
            </section>

            <section className="bg-white rounded-lg shadow-sm p-5">
              <h2 className="font-semibold mb-3">往來紀錄（{lead.interactions.length}）</h2>
              {lead.interactions.length === 0 ? (
                <p className="text-sm text-gray-400">還沒有任何往來。</p>
              ) : (
                <ol className="space-y-3">
                  {lead.interactions.map((i) => (
                    <li key={i.id} className="border-l-2 border-gray-200 pl-3 text-sm">
                      <div className="text-gray-500 text-xs">
                        {fmtDateTime(i.createdAt)}・{INTERACTION_LABELS[i.type] ?? i.type}
                        {i.channel ? `・${i.channel}` : ""}
                      </div>
                      {i.summary && <p className="text-gray-900 whitespace-pre-wrap">{i.summary}</p>}
                      {i.result && <p className="text-gray-600">→ {i.result}</p>}
                    </li>
                  ))}
                </ol>
              )}
            </section>
          </>
        )}
      </main>
    </div>
  );
}
