// 需要登入的路由才包 next-auth 的 SessionProvider；公開頁不設任何 cookie（見 /privacy#traffic）。

import { SessionProvider } from "@/components/session-provider";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return <SessionProvider>{children}</SessionProvider>;
}
