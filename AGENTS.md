# Agent notes

Read README.md for what this repo is and how it fits together.

- `pnpm build` and `pnpm dev` refuse to start without the three env vars. When there's no `.env.local`, pass the CI placeholders inline: `NEXT_PUBLIC_PADDLE_CLIENT_TOKEN=test_ci_placeholder NEXT_PUBLIC_PADDLE_ENV=sandbox NEXT_PUBLIC_APP_REDIRECT_URL=myapp://purchase-complete`. Never write a real token to a file in the repo.
- `pnpm dev` runs until stopped: start it in the background, and stop it when you're done.
- Safe to run unprompted: `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm build`, `pnpm format`.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

@CONTRIBUTING.md
