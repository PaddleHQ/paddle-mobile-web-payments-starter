# Contributing

Contributions are welcome. If you've found a bug or have an idea, [open an issue](https://github.com/PaddleHQ/paddle-mobile-web-payments-starter/issues) first so we can talk it through. For help with Paddle itself, contact [sellers@paddle.com](mailto:sellers@paddle.com).

## Set up

You need Node.js 24 and pnpm.

```bash
pnpm install
cp .env.example .env.local
pnpm dev
```

Fill in `.env.local` with a sandbox client-side token, then open `http://localhost:3000/checkout?price_id=<a sandbox price ID>`. `pnpm dev` and `pnpm build` both stop with a message if an environment variable is missing or wrong. Pay with a sandbox [test card](https://developer.paddle.com/sdks/sandbox); Apple Pay doesn't appear on `localhost`.

## Check your change

CI runs these on every pull request, and they should pass locally first:

```bash
pnpm format:check   # pnpm format to fix
pnpm lint
pnpm typecheck
pnpm test
pnpm build
```

For anything a buyer sees, also try it in a browser at phone width and at desktop width, in light and dark themes. Pull requests that change the UI should include screenshots.

## How the code is organised

- `src/lib/` holds the logic, as plain functions with Vitest tests beside them (`*.test.ts`): reading URL parameters, building the Paddle.js options, summarising the plan, building the return URL, and validating the environment. Logic that can break without anyone noticing belongs here, with a test.
- `src/components/checkout/` holds the React components. They render what `src/lib/` gives them and keep their own text.
- `src/app/` holds the routes: `/`, `/checkout` and `/checkout/success`.

## Things to know before changing it

- **`/checkout` is Express only.** Payment links on `/` (`?_ptxn=`) are the exception: Paddle.js opens its standard checkout for them by itself. Paddle's Express checkout ignores some Paddle.js settings and rejects others: `allowedPaymentMethods`, `customerAuthToken`, `savedPaymentMethodId` and `upsell` can't be used with it. See [Express checkout](https://developer.paddle.com/concepts/sell/express-checkout).
- **Anything that reads URL parameters sits inside `<Suspense>`.** The app uses Next.js Cache Components, which needs this so the rest of the page can be prerendered.
- **There are exactly three environment variables**, all public and all needed at build time. Adding one means updating `src/lib/env.ts` and its tests, `.env.example`, the README, the Vercel deploy button's `env` list and the CI workflow.
- **Nothing here needs a secret.** The checkout only uses a client-side token. Keep API keys out of the code, `.env.example` and `NEXT_PUBLIC_` variables.
- **`public/.well-known/apple-developer-merchantid-domain-association` is Paddle's file, byte for byte.** Apple checks it during domain verification. Prettier skips it; don't edit it by hand.
- **The return URL keeps the seller's query string exactly as written** and adds `transactionId`. Existing apps read that parameter name, so don't rename it.
- **This repository is public.** Keep anything private to your company out of code, commits and pull requests.

## Submit a pull request

Fork the repo, make your change on a branch, and open a pull request against `main`. Describe what changed and why, and how you checked it. We'll review it and get back to you. Thanks for making Paddle better for everyone.
