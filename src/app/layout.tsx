// Spec: specs/market-development-tool/spec.md
// Task: specs/market-development-tool/tasks.md — Task 1

import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { SITE_URL } from "@/content/site";

const geistSans = localFont({
  src: "./fonts/GeistVF.woff",
  variable: "--font-geist-sans",
  weight: "100 900",
});
const geistMono = localFont({
  src: "./fonts/GeistMonoVF.woff",
  variable: "--font-geist-mono",
  weight: "100 900",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "詔雲科技 aixmoment｜傳統產業系統升級與 AI 導入",
  description: "替製造、食品、物流、營建與代書事務所做流程系統化、AI 文件辨識與資料整合。",
};

// SessionProvider 只放在需要登入的路由（dashboard／login 的 layout），
// 公開頁不呼叫 /api/auth/session，也就不會設 next-auth 的 cookie。見 docs/handoff/traffic-tail.md
export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-TW">
      <body className={`${geistSans.variable} ${geistMono.variable} antialiased`}>
        {children}
      </body>
    </html>
  );
}
