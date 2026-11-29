// Spec: specs/market-development-tool/spec.md — Security Requirements (Auth)
// Task: specs/market-development-tool/tasks.md — Task 3

import { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import { compare, hash } from "bcryptjs";
import { randomBytes } from "crypto";
import prisma from "@/lib/prisma";
import { buildOAuthProviders } from "@/lib/auth-providers";
import { checkOAuthSignIn, parseAdminEmails } from "@/lib/oauth-allowlist";

/**
 * 允許清單內的人：沿用資料庫同 email 使用者（含角色）；沒有就建立為 admin。
 * OAuth 建立的使用者沒有可用密碼（存一組隨機雜湊），只能用 Google／LINE 登入。
 */
async function findOrCreateOAuthUser(email: string, name?: string | null) {
  const existing = await prisma.user.findFirst({
    where: { email: { equals: email, mode: "insensitive" } },
  });
  if (existing) return existing;
  return prisma.user.create({
    data: {
      email,
      name: name ?? null,
      role: "admin",
      passwordHash: await hash(randomBytes(32).toString("hex"), 10),
    },
  });
}

export const authOptions: NextAuthOptions = {
  providers: [
    // 帳密登入保留當備援
    CredentialsProvider({
      name: "credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "密碼", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) return null;

        const user = await prisma.user.findUnique({
          where: { email: credentials.email },
        });

        if (!user) return null;

        const isValid = await compare(credentials.password, user.passwordHash);
        if (!isValid) return null;

        return {
          id: user.id,
          email: user.email,
          name: user.name,
          role: user.role,
        };
      },
    }),
    ...buildOAuthProviders(),
  ],
  callbacks: {
    async signIn({ user, account, profile }) {
      if (!account || account.provider === "credentials") return true;
      const result = checkOAuthSignIn({
        provider: account.provider,
        profile: profile as Record<string, unknown> | undefined,
        fallbackEmail: user?.email,
        adminEmails: parseAdminEmails(process.env.ADMIN_EMAILS),
      });
      if (!result.ok) return `/login?error=${result.reason}`;
      await findOrCreateOAuthUser(result.email, user?.name);
      return true;
    },
    async jwt({ token, user, account }) {
      if (account && account.provider !== "credentials" && user?.email) {
        // OAuth：user.id 是 Google／LINE 的 id，改成資料庫使用者的 id 與角色
        const dbUser = await findOrCreateOAuthUser(user.email.trim().toLowerCase(), user.name);
        token.id = dbUser.id;
        token.role = dbUser.role;
        token.email = dbUser.email;
        token.name = dbUser.name ?? token.name;
        return token;
      }
      if (user) {
        token.id = user.id;
        token.role = (user as unknown as { role: string }).role;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        (session.user as { id: string }).id = token.id as string;
        (session.user as { role: string }).role = token.role as string;
      }
      return session;
    },
  },
  pages: {
    signIn: "/login",
  },
  session: {
    strategy: "jwt",
  },
  secret: process.env.NEXTAUTH_SECRET,
};
