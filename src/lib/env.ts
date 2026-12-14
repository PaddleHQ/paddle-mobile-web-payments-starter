export type EnvVarName = "NEXT_PUBLIC_PADDLE_CLIENT_TOKEN" | "NEXT_PUBLIC_PADDLE_ENV" | "NEXT_PUBLIC_APP_REDIRECT_URL";

export type EnvIssue = { name: EnvVarName; problem: "missing" | "invalid"; hint: string };

export type Env = {
  paddleClientToken: string;
  paddleEnvironment: "sandbox" | "production";
  appRedirectUrl: string;
};

export type EnvResult = { ok: true; env: Env } | { ok: false; issues: EnvIssue[] };

export type EnvSource = Partial<Record<EnvVarName, string | undefined>> & Record<string, string | undefined>;

const UNSAFE_REDIRECT_PROTOCOLS = ["javascript:", "data:", "vbscript:", "file:"];

export function validateEnv(source: EnvSource): EnvResult {
  const issues: EnvIssue[] = [];
  const token = source.NEXT_PUBLIC_PADDLE_CLIENT_TOKEN?.trim();
  const environment = source.NEXT_PUBLIC_PADDLE_ENV?.trim();
  const redirectUrl = source.NEXT_PUBLIC_APP_REDIRECT_URL?.trim();

  const isValidEnvironment = environment === "sandbox" || environment === "production";

  if (!token) {
    issues.push({
      name: "NEXT_PUBLIC_PADDLE_CLIENT_TOKEN",
      problem: "missing",
      hint: "Create a client-side token in Paddle > My account > Settings > Authentication.",
    });
  } else if (token.startsWith("pdl_")) {
    // NEXT_PUBLIC_ values ship to every buyer's browser, and an API key there would be public.
    issues.push({
      name: "NEXT_PUBLIC_PADDLE_CLIENT_TOKEN",
      problem: "invalid",
      hint: "This is an API key, which must stay secret. Use a client-side token (test_ or live_) from Paddle > My account > Settings > Authentication.",
    });
  } else if (environment === "production" && token.startsWith("test_")) {
    issues.push({
      name: "NEXT_PUBLIC_PADDLE_CLIENT_TOKEN",
      problem: "invalid",
      hint: 'This is a sandbox token (test_) but NEXT_PUBLIC_PADDLE_ENV is "production".',
    });
  } else if (environment === "sandbox" && token.startsWith("live_")) {
    issues.push({
      name: "NEXT_PUBLIC_PADDLE_CLIENT_TOKEN",
      problem: "invalid",
      hint: 'This is a live token (live_) but NEXT_PUBLIC_PADDLE_ENV is "sandbox".',
    });
  }

  if (!isValidEnvironment) {
    issues.push({
      name: "NEXT_PUBLIC_PADDLE_ENV",
      problem: environment ? "invalid" : "missing",
      hint: 'Set it to "sandbox" or "production".',
    });
  }

  if (!redirectUrl) {
    issues.push({
      name: "NEXT_PUBLIC_APP_REDIRECT_URL",
      problem: "missing",
      hint: "Set it to the URL that opens your app, like myapp://purchase-complete.",
    });
  } else if (!isSafeAbsoluteUrl(redirectUrl)) {
    issues.push({
      name: "NEXT_PUBLIC_APP_REDIRECT_URL",
      problem: "invalid",
      hint: "Use a full URL with a scheme, like myapp://purchase-complete or https://yourapp.com/purchase-complete.",
    });
  }

  if (issues.length > 0 || !token || !isValidEnvironment || !redirectUrl) {
    return { ok: false, issues };
  }

  return { ok: true, env: { paddleClientToken: token, paddleEnvironment: environment, appRedirectUrl: redirectUrl } };
}

function isSafeAbsoluteUrl(value: string): boolean {
  // URL() reads "localhost:3000" as scheme "localhost:", so require "scheme://" explicitly.
  if (!/^[a-z][a-z0-9+.-]*:\/\//i.test(value)) return false;
  try {
    return !UNSAFE_REDIRECT_PROTOCOLS.includes(new URL(value).protocol);
  } catch {
    return false;
  }
}

export function formatEnvIssues(issues: EnvIssue[]): string {
  const lines = issues.map((issue) => `- ${issue.name} is ${issue.problem}. ${issue.hint}`);
  return [
    "This checkout isn't set up yet:",
    ...lines,
    "Set these in your Vercel project (or .env.local), then redeploy.",
  ].join("\n");
}

export function getEnv(): Env {
  // Next only inlines NEXT_PUBLIC_* values into browser code when each is read by its full name.
  const result = validateEnv({
    NEXT_PUBLIC_PADDLE_CLIENT_TOKEN: process.env.NEXT_PUBLIC_PADDLE_CLIENT_TOKEN,
    NEXT_PUBLIC_PADDLE_ENV: process.env.NEXT_PUBLIC_PADDLE_ENV,
    NEXT_PUBLIC_APP_REDIRECT_URL: process.env.NEXT_PUBLIC_APP_REDIRECT_URL,
  });
  if (!result.ok) throw new Error(formatEnvIssues(result.issues));
  return result.env;
}
