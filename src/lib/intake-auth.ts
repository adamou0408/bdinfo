// 給 AI（主工作階段）拉詢問用的 Bearer token 驗證。token 只放在環境變數 INTAKE_API_TOKEN。

import crypto from "crypto";

/**
 * 沒設 token 一律拒絕；比對用固定時間比較。
 * 先各自做 SHA-256 再比，長度一定相同，timingSafeEqual 不會因長度不同提早結束。
 */
export function isIntakeAuthorized(
  authorization: string | null | undefined,
  expected: string | undefined = process.env.INTAKE_API_TOKEN,
): boolean {
  if (!expected || expected.length < 16) return false;
  if (!authorization) return false;
  const m = /^Bearer\s+(.+)$/i.exec(authorization.trim());
  if (!m) return false;
  const a = crypto.createHash("sha256").update(m[1].trim()).digest();
  const b = crypto.createHash("sha256").update(expected).digest();
  return crypto.timingSafeEqual(a, b);
}
