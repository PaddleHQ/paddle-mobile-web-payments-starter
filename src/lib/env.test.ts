import { afterEach, describe, expect, it, vi } from "vitest";
import { formatEnvIssues, getEnv, validateEnv } from "./env";

const valid = {
  NEXT_PUBLIC_PADDLE_CLIENT_TOKEN: "test_abc123",
  NEXT_PUBLIC_PADDLE_ENV: "sandbox",
  NEXT_PUBLIC_APP_REDIRECT_URL: "myapp://purchase-complete",
};

function issuesFor(source: Parameters<typeof validateEnv>[0]) {
  const result = validateEnv(source);
  if (result.ok) throw new Error("expected validation to fail");
  return result.issues;
}

describe("validateEnv", () => {
  it("accepts a complete sandbox setup", () => {
    expect(validateEnv(valid)).toEqual({
      ok: true,
      env: {
        paddleClientToken: "test_abc123",
        paddleEnvironment: "sandbox",
        appRedirectUrl: "myapp://purchase-complete",
      },
    });
  });

  it("reports every variable as missing when none are set", () => {
    expect(issuesFor({}).map((i) => [i.name, i.problem])).toEqual([
      ["NEXT_PUBLIC_PADDLE_CLIENT_TOKEN", "missing"],
      ["NEXT_PUBLIC_PADDLE_ENV", "missing"],
      ["NEXT_PUBLIC_APP_REDIRECT_URL", "missing"],
    ]);
  });

  it("treats whitespace-only values as missing", () => {
    const issues = issuesFor({ ...valid, NEXT_PUBLIC_PADDLE_CLIENT_TOKEN: "   " });
    expect(issues.map((i) => [i.name, i.problem])).toEqual([["NEXT_PUBLIC_PADDLE_CLIENT_TOKEN", "missing"]]);
  });

  it("trims surrounding whitespace from pasted values", () => {
    const result = validateEnv({
      NEXT_PUBLIC_PADDLE_CLIENT_TOKEN: "  test_abc123 \n",
      NEXT_PUBLIC_PADDLE_ENV: " sandbox ",
      NEXT_PUBLIC_APP_REDIRECT_URL: " myapp://purchase-complete ",
    });
    expect(result).toEqual({
      ok: true,
      env: {
        paddleClientToken: "test_abc123",
        paddleEnvironment: "sandbox",
        appRedirectUrl: "myapp://purchase-complete",
      },
    });
  });

  it("rejects an environment other than sandbox or production", () => {
    const issues = issuesFor({ ...valid, NEXT_PUBLIC_PADDLE_ENV: "live" });
    expect(issues).toHaveLength(1);
    expect(issues[0]).toMatchObject({ name: "NEXT_PUBLIC_PADDLE_ENV", problem: "invalid" });
    expect(issues[0].hint).toContain('"sandbox"');
    expect(issues[0].hint).toContain('"production"');
  });

  it("rejects a sandbox token used with production", () => {
    const issues = issuesFor({ ...valid, NEXT_PUBLIC_PADDLE_ENV: "production" });
    expect(issues).toHaveLength(1);
    expect(issues[0]).toMatchObject({ name: "NEXT_PUBLIC_PADDLE_CLIENT_TOKEN", problem: "invalid" });
    expect(issues[0].hint).toContain("sandbox");
  });

  it("rejects a live token used with sandbox", () => {
    const issues = issuesFor({ ...valid, NEXT_PUBLIC_PADDLE_CLIENT_TOKEN: "live_abc123" });
    expect(issues).toHaveLength(1);
    expect(issues[0]).toMatchObject({ name: "NEXT_PUBLIC_PADDLE_CLIENT_TOKEN", problem: "invalid" });
    expect(issues[0].hint).toContain("live");
  });

  it.each(["sandbox", "production"])("rejects a %s API key, which must never reach the browser", (environment) => {
    const issues = issuesFor({
      ...valid,
      NEXT_PUBLIC_PADDLE_ENV: environment,
      NEXT_PUBLIC_PADDLE_CLIENT_TOKEN: "pdl_sdbx_apikey_abc123",
    });
    expect(issues).toHaveLength(1);
    expect(issues[0]).toMatchObject({ name: "NEXT_PUBLIC_PADDLE_CLIENT_TOKEN", problem: "invalid" });
    expect(issues[0].hint).toContain("API key");
  });

  it("accepts a token without a known prefix", () => {
    expect(validateEnv({ ...valid, NEXT_PUBLIC_PADDLE_CLIENT_TOKEN: "abc" }).ok).toBe(true);
  });

  it.each(["myapp", "/success", "javascript:alert(1)", "data:text/html,hi", "localhost:3000", "yourapp.com:443/done"])(
    "rejects %s as a redirect URL",
    (url) => {
      const issues = issuesFor({ ...valid, NEXT_PUBLIC_APP_REDIRECT_URL: url });
      expect(issues.map((i) => [i.name, i.problem])).toEqual([["NEXT_PUBLIC_APP_REDIRECT_URL", "invalid"]]);
    },
  );

  it.each(["myapp://purchase-complete", "myapp://done?source=web", "https://yourapp.com/purchase-complete"])(
    "accepts %s as a redirect URL",
    (url) => {
      expect(validateEnv({ ...valid, NEXT_PUBLIC_APP_REDIRECT_URL: url }).ok).toBe(true);
    },
  );
});

describe("formatEnvIssues", () => {
  it("lists every variable with its hint and ends by telling the seller to redeploy", () => {
    const issues = issuesFor({ NEXT_PUBLIC_PADDLE_ENV: "live" });
    const message = formatEnvIssues(issues);
    for (const issue of issues) {
      expect(message).toContain(issue.name);
      expect(message).toContain(issue.hint);
    }
    expect(message.trim().split("\n").at(-1)).toContain("redeploy");
  });
});

describe("getEnv", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("throws an error naming every missing variable", () => {
    vi.stubEnv("NEXT_PUBLIC_PADDLE_CLIENT_TOKEN", "");
    vi.stubEnv("NEXT_PUBLIC_PADDLE_ENV", "");
    vi.stubEnv("NEXT_PUBLIC_APP_REDIRECT_URL", "");
    expect(() => getEnv()).toThrowError(
      /NEXT_PUBLIC_PADDLE_CLIENT_TOKEN[\s\S]*NEXT_PUBLIC_PADDLE_ENV[\s\S]*NEXT_PUBLIC_APP_REDIRECT_URL/,
    );
  });

  it("returns the trimmed values when the setup is valid", () => {
    vi.stubEnv("NEXT_PUBLIC_PADDLE_CLIENT_TOKEN", " test_abc123 ");
    vi.stubEnv("NEXT_PUBLIC_PADDLE_ENV", "sandbox");
    vi.stubEnv("NEXT_PUBLIC_APP_REDIRECT_URL", "myapp://purchase-complete");
    expect(getEnv()).toEqual({
      paddleClientToken: "test_abc123",
      paddleEnvironment: "sandbox",
      appRedirectUrl: "myapp://purchase-complete",
    });
  });
});
