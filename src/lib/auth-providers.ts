// 依環境變數決定要啟用哪些 OAuth 登入。兩個值都有設定才啟用；沒設就只有帳密登入。
// 只在 Node 端（API route／server component）使用。

import type { Provider } from "next-auth/providers/index";
import GoogleProvider from "next-auth/providers/google";
import LineProvider from "next-auth/providers/line";

type Env = Record<string, string | undefined>;

const has = (v: string | undefined) => typeof v === "string" && v.trim().length > 0;

export function enabledOAuthProviders(env: Env = process.env): { google: boolean; line: boolean } {
  return {
    google: has(env.GOOGLE_CLIENT_ID) && has(env.GOOGLE_CLIENT_SECRET),
    line: has(env.LINE_LOGIN_CHANNEL_ID) && has(env.LINE_LOGIN_CHANNEL_SECRET),
  };
}

export function buildOAuthProviders(env: Env = process.env): Provider[] {
  const enabled = enabledOAuthProviders(env);
  const providers: Provider[] = [];
  if (enabled.google) {
    providers.push(
      GoogleProvider({
        clientId: env.GOOGLE_CLIENT_ID!.trim(),
        clientSecret: env.GOOGLE_CLIENT_SECRET!.trim(),
      }),
    );
  }
  if (enabled.line) {
    providers.push(
      LineProvider({
        clientId: env.LINE_LOGIN_CHANNEL_ID!.trim(),
        clientSecret: env.LINE_LOGIN_CHANNEL_SECRET!.trim(),
        // 預設只有 openid profile；要 email 才能比對允許清單（需通過 LINE 的 email 權限申請）
        authorization: { params: { scope: "openid profile email" } },
      }),
    );
  }
  return providers;
}
