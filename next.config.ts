import type { NextConfig } from "next";
import { formatEnvIssues, validateEnv } from "./src/lib/env";

const envResult = validateEnv(process.env);
if (!envResult.ok) throw new Error(formatEnvIssues(envResult.issues));

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
