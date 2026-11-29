// 匯出六都地政士事務所名單 CSV（不進 git）。
// 用法：npm run export:land-leads [-- 輸出路徑]
// 預設輸出：out/land-leads-六都-YYYYMMDD.csv（out/ 已在 .gitignore）
// 只抓其中幾個市：LAND_LEADS_CITIES=臺中市,臺南市 npm run export:land-leads

import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { LandAgentDataSource, parseCities } from "../src/services/land-agent-source";
import { SIX_CITIES, buildLandLeadExport } from "../src/services/land-leads-export";

async function main() {
  const picked = parseCities(process.env.LAND_LEADS_CITIES);
  const cities = picked.length ? picked : [...SIX_CITIES];
  const date = new Date().toISOString().slice(0, 10).replace(/-/g, "");
  const outPath = resolve(process.argv[2] ?? `out/land-leads-六都-${date}.csv`);

  const { rows, csv, counts } = await buildLandLeadExport(new LandAgentDataSource(cities));
  if (rows.length === 0) {
    console.error("沒有抓到資料（來源網站可能暫時無法連線），未寫出檔案。");
    process.exit(1);
  }
  mkdirSync(dirname(outPath), { recursive: true });
  writeFileSync(outPath, csv, "utf8");

  console.log(`已寫出 ${rows.length} 間事務所 → ${outPath}`);
  console.log("縣市\t事務所\t聯合事務所\t含人名");
  for (const c of counts.filter((c) => cities.includes(c.city)))
    console.log(`${c.city}\t${c.offices}\t${c.joint}\t${c.personalName}`);
  console.log("資料來源：內政部地政司「地政士開業資料」（政府資料開放授權條款第 1 版）");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
