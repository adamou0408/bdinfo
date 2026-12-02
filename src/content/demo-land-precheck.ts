// 示範頁 /demo/land-precheck 的資料：全部是虛構的人名、地號與日期，只用來展示畫面。
// 不接模型：「讀出的欄位」是寫死的，核對結果由 crossCheck() 從這些欄位算出來。

export type Light = "green" | "yellow" | "red";

export interface DemoDoc {
  id: string;
  name: string;
  pages: number;
}

export const DEMO_DOCS: DemoDoc[] = [
  { id: "apply", name: "土地登記申請書", pages: 2 },
  { id: "contract", name: "買賣契約書", pages: 3 },
  { id: "transcript", name: "土地登記謄本", pages: 1 },
  { id: "id-buyer", name: "權利人身分證明", pages: 1 },
  { id: "seal-cert", name: "義務人印鑑證明", pages: 1 },
  { id: "power", name: "委託書", pages: 1 },
];

export const docName = (id: string) => DEMO_DOCS.find((d) => d.id === id)?.name ?? id;

/** 一個要跨文件一致的欄位：每份文件讀出的值（沒有這欄的文件不列）。 */
export interface DemoField {
  key: string;
  label: string;
  /** 讀出的值；null = 這份文件應該有，但沒讀到（例如字跡模糊）。 */
  values: Record<string, string | null>;
  /** 自訂規則（例如持分加總）；回傳 null 代表照「全部相同」判斷。 */
  rule?: (values: Record<string, string | null>) => { light: Light; note: string } | null;
}

/** 把 "1/2" 這種分數轉成數字。 */
export function fraction(s: string): number | null {
  const m = /^(\d+)\s*\/\s*(\d+)$/.exec(s.trim());
  if (!m || Number(m[2]) === 0) return null;
  return Number(m[1]) / Number(m[2]);
}

export const DEMO_FIELDS: DemoField[] = [
  {
    key: "buyer",
    label: "權利人姓名",
    values: { apply: "林小青", contract: "林小青", "id-buyer": "林小青", power: "林小青" },
  },
  {
    key: "seller",
    label: "義務人姓名",
    values: { apply: "陳志峰", contract: "陳志峯", transcript: "陳志峰", "seal-cert": "陳志峰" },
  },
  {
    key: "parcel",
    label: "地號",
    values: { apply: "示範段 0123-0000", contract: "示範段 0123-0000", transcript: "示範段 0123-0000" },
  },
  {
    key: "share",
    label: "權利範圍（持分）",
    // 申請書、契約書寫的是「移轉」的持分；謄本寫的是義務人「現有」的持分。
    values: { apply: "1/2", contract: "1/2", transcript: "1/3" },
    rule: (v) => {
      const held = v.transcript ? fraction(v.transcript) : null;
      const moving = [v.apply, v.contract].map((x) => (x ? fraction(x) : null));
      if (held === null || moving.some((x) => x === null)) return { light: "yellow", note: "持分沒有全部讀到，請人工確認" };
      if (moving[0] !== moving[1]) return { light: "red", note: "申請書和契約書的移轉持分不同" };
      if ((moving[0] as number) > held) return { light: "red", note: `移轉 ${v.apply} 大於謄本上現有的 ${v.transcript}` };
      return { light: "green", note: "移轉持分沒有超過現有持分" };
    },
  },
  {
    key: "contract-date",
    label: "立約日期",
    values: { apply: "115-03-02", contract: null },
  },
];

export interface CheckRow {
  key: string;
  label: string;
  light: Light;
  note: string;
  values: Record<string, string | null>;
}

/** 跨文件核對：全部相同 = 綠；有沒讀到的 = 黃（請人看）；有不同 = 紅。 */
export function crossCheck(field: DemoField): CheckRow {
  const base = { key: field.key, label: field.label, values: field.values };
  const custom = field.rule?.(field.values);
  if (custom) return { ...base, ...custom };
  const entries = Object.entries(field.values);
  const missing = entries.filter(([, v]) => v === null).map(([id]) => docName(id));
  const distinct = Array.from(new Set(entries.map(([, v]) => v).filter((v): v is string => v !== null)));
  if (distinct.length > 1) {
    const groups = distinct.map((v) => `${v}（${entries.filter(([, x]) => x === v).map(([id]) => docName(id)).join("、")}）`);
    return { ...base, light: "red", note: `寫法不同：${groups.join(" ／ ")}` };
  }
  if (missing.length) return { ...base, light: "yellow", note: `${missing.join("、")}沒有讀到，請人工確認` };
  return { ...base, light: "green", note: `${entries.length} 份文件一致` };
}

/** 印章比對（虛構結果）：每一處蓋章位置和印鑑證明比。 */
export const DEMO_SEALS: { where: string; light: Light; note: string }[] = [
  { where: "申請書 第 1 頁 義務人欄", light: "green", note: "外框、字形與印鑑證明相符" },
  { where: "契約書 第 3 頁 賣方簽章欄", light: "green", note: "外框、字形與印鑑證明相符" },
  { where: "委託書 委託人欄", light: "yellow", note: "印泥不均，右下角看不清楚，請人工確認" },
];

export function demoResults(): CheckRow[] {
  return DEMO_FIELDS.map(crossCheck);
}
