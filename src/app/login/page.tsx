// 登入頁：伺服器端讀環境變數決定要不要顯示 Google／LINE 按鈕，表單本身在 login-form.tsx。

import { enabledOAuthProviders } from "@/lib/auth-providers";
import { OAUTH_ERROR_MESSAGES } from "@/lib/oauth-allowlist";
import LoginForm from "./login-form";

// 環境變數在執行時讀，不能在 build 時固定下來
export const dynamic = "force-dynamic";

export default function LoginPage({
  searchParams,
}: {
  searchParams: { error?: string | string[] };
}) {
  const { google, line } = enabledOAuthProviders();
  const code = Array.isArray(searchParams.error) ? searchParams.error[0] : searchParams.error;
  const initialError = code ? OAUTH_ERROR_MESSAGES[code] ?? OAUTH_ERROR_MESSAGES.Default : "";
  return <LoginForm google={google} line={line} initialError={initialError} />;
}
