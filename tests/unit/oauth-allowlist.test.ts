import { checkOAuthSignIn, parseAdminEmails, OAUTH_ERROR_MESSAGES } from "@/lib/oauth-allowlist";
import { buildOAuthProviders, enabledOAuthProviders } from "@/lib/auth-providers";

const admins = parseAdminEmails(" Adam@Aixmoment.com , ,ops@example.com");

describe("parseAdminEmails", () => {
  it("trims, lowercases and drops empty entries", () => {
    expect(admins).toEqual(["adam@aixmoment.com", "ops@example.com"]);
    expect(parseAdminEmails(undefined)).toEqual([]);
    expect(parseAdminEmails("")).toEqual([]);
  });
});

describe("checkOAuthSignIn", () => {
  it("allows a verified Google email regardless of case", () => {
    expect(
      checkOAuthSignIn({ provider: "google", profile: { email: "ADAM@aixmoment.COM", email_verified: true }, adminEmails: admins }),
    ).toEqual({ ok: true, email: "adam@aixmoment.com" });
    expect(
      checkOAuthSignIn({ provider: "google", profile: { email: "adam@aixmoment.com", email_verified: "true" }, adminEmails: admins }).ok,
    ).toBe(true);
  });

  it("rejects an unverified Google email even if it is on the list", () => {
    for (const v of [false, undefined, "false"]) {
      expect(
        checkOAuthSignIn({ provider: "google", profile: { email: "adam@aixmoment.com", email_verified: v }, adminEmails: admins }),
      ).toEqual({ ok: false, reason: "unverified" });
    }
  });

  it("rejects emails not on the list", () => {
    expect(
      checkOAuthSignIn({ provider: "google", profile: { email: "someone@gmail.com", email_verified: true }, adminEmails: admins }),
    ).toEqual({ ok: false, reason: "not_allowed" });
    expect(
      checkOAuthSignIn({ provider: "line", profile: { email: "someone@gmail.com" }, adminEmails: admins }),
    ).toEqual({ ok: false, reason: "not_allowed" });
  });

  it("rejects everyone when ADMIN_EMAILS is empty", () => {
    expect(
      checkOAuthSignIn({ provider: "google", profile: { email: "adam@aixmoment.com", email_verified: true }, adminEmails: [] }).ok,
    ).toBe(false);
  });

  it("rejects LINE without email with a dedicated reason", () => {
    expect(checkOAuthSignIn({ provider: "line", profile: { sub: "U123", name: "Adam" }, adminEmails: admins })).toEqual({
      ok: false,
      reason: "line_no_email",
    });
    expect(OAUTH_ERROR_MESSAGES.line_no_email).toContain("email");
  });

  it("allows LINE with an allowed email (case-insensitive), using fallback email", () => {
    expect(checkOAuthSignIn({ provider: "line", profile: {}, fallbackEmail: "Ops@Example.com", adminEmails: admins })).toEqual({
      ok: true,
      email: "ops@example.com",
    });
  });
});

describe("OAuth providers from env", () => {
  it("enables nothing when env vars are missing or partial", () => {
    expect(enabledOAuthProviders({})).toEqual({ google: false, line: false });
    expect(buildOAuthProviders({})).toEqual([]);
    expect(buildOAuthProviders({ GOOGLE_CLIENT_ID: "x", LINE_LOGIN_CHANNEL_SECRET: "y" })).toEqual([]);
    expect(enabledOAuthProviders({ GOOGLE_CLIENT_ID: " ", GOOGLE_CLIENT_SECRET: "s" }).google).toBe(false);
  });

  it("enables each provider only when both id and secret are set", () => {
    const ids = buildOAuthProviders({ GOOGLE_CLIENT_ID: "g", GOOGLE_CLIENT_SECRET: "gs" }).map((p) => p.id);
    expect(ids).toEqual(["google"]);
    const both = buildOAuthProviders({
      GOOGLE_CLIENT_ID: "g",
      GOOGLE_CLIENT_SECRET: "gs",
      LINE_LOGIN_CHANNEL_ID: "l",
      LINE_LOGIN_CHANNEL_SECRET: "ls",
    });
    expect(both.map((p) => p.id)).toEqual(["google", "line"]);
  });

  it("asks LINE for the email scope", () => {
    const [line] = buildOAuthProviders({ LINE_LOGIN_CHANNEL_ID: "l", LINE_LOGIN_CHANNEL_SECRET: "ls" });
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    expect(JSON.stringify((line as any).options.authorization)).toContain("email");
  });
});
