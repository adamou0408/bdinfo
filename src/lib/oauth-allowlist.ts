// Google／LINE 登入的允許清單判斷（純函式，不碰資料庫，方便測試）。
// 規則見 docs/handoff/oauth.md：email 必須在 ADMIN_EMAILS 內；Google 要 email_verified；
// LINE 沒有給 email（尚未通過 email 權限申請）就拒絕。

export type OAuthDenyReason = "no_email" | "line_no_email" | "unverified" | "not_allowed";

export type OAuthCheckResult =
  | { ok: true; email: string }
  | { ok: false; reason: OAuthDenyReason };

/** 登入頁 ?error= 用的代碼，對應 next-auth signIn callback 回傳的 redirect。 */
export const OAUTH_ERROR_MESSAGES: Record<string, string> = {
  line_no_email:
    "LINE 沒有提供 email，所以無法確認身分。LINE 的 email 權限申請通過前，請改用 Google 或帳號密碼登入。",
  unverified: "這個 Google 帳號的 email 尚未驗證，請先到 Google 完成驗證，或改用帳號密碼登入。",
  not_allowed: "這個帳號沒有後台權限。需要權限請聯絡管理者。",
  no_email: "登入服務沒有提供 email，所以無法確認身分，請改用其他方式登入。",
  // next-auth 內建代碼
  OAuthSignin: "無法連到登入服務，請稍後再試。",
  OAuthCallback: "登入服務回應有誤，請再試一次。",
  OAuthAccountNotLinked: "這個 email 已用其他方式登入過，請改用原本的方式。",
  AccessDenied: "這個帳號沒有後台權限。",
  Callback: "登入過程發生錯誤，請再試一次。",
  CredentialsSignin: "帳號或密碼錯誤",
  Default: "登入失敗，請再試一次。",
};

export function parseAdminEmails(raw: string | undefined): string[] {
  if (!raw) return [];
  return raw
    .split(",")
    .map((s) => s.trim().toLowerCase())
    .filter((s) => s.length > 0);
}

export function normalizeEmail(email: unknown): string | null {
  if (typeof email !== "string") return null;
  const e = email.trim().toLowerCase();
  return e.length > 0 ? e : null;
}

/**
 * provider：next-auth 的 provider id（"google" | "line"）。
 * profile：provider 回傳的原始 profile（OIDC claims）。
 * fallbackEmail：next-auth 整理過的 user.email（沒有 profile.email 時用）。
 */
export function checkOAuthSignIn(input: {
  provider: string;
  profile?: Record<string, unknown> | null;
  fallbackEmail?: string | null;
  adminEmails: string[];
}): OAuthCheckResult {
  const { provider, profile, fallbackEmail, adminEmails } = input;
  const email = normalizeEmail(profile?.email) ?? normalizeEmail(fallbackEmail);

  if (!email) return { ok: false, reason: provider === "line" ? "line_no_email" : "no_email" };

  if (provider === "google") {
    // Google 的 email_verified 可能是 boolean，也可能是字串 "true"
    const v = profile?.email_verified;
    if (!(v === true || v === "true")) return { ok: false, reason: "unverified" };
  }

  const allowed = new Set(adminEmails.map((e) => e.toLowerCase()));
  if (!allowed.has(email)) return { ok: false, reason: "not_allowed" };

  return { ok: true, email };
}
