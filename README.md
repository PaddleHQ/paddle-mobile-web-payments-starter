# Paddle mobile web payments starter

A ready-made web checkout for your iOS or Android app. Your app opens it in the buyer's browser with the plan they picked. The buyer pays with Apple Pay, Google Pay, card or PayPal, then goes straight back to your app.

You don't need to write web code. Deploy it to Vercel in one click, set three environment variables, add your branding in one file, and point your app at it.

[Paddle Billing](https://www.paddle.com/billing?utm_source=dx&utm_medium=paddle-mobile-web-payments-starter) is the merchant of record behind the checkout: it handles payments, sales tax and VAT, fraud, chargebacks and buyer support.

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2FPaddleHQ%2Fpaddle-mobile-web-payments-starter&env=NEXT_PUBLIC_PADDLE_CLIENT_TOKEN,NEXT_PUBLIC_PADDLE_ENV,NEXT_PUBLIC_APP_REDIRECT_URL&envDescription=Your%20Paddle%20client-side%20token%2C%20sandbox%20or%20production%2C%20and%20the%20URL%20that%20opens%20your%20app%20after%20payment.&envLink=https%3A%2F%2Fgithub.com%2FPaddleHQ%2Fpaddle-mobile-web-payments-starter%232-set-the-environment-variables&project-name=app-checkout&repository-name=app-checkout)

## How it works

```mermaid
sequenceDiagram
    participant App as Your app
    participant Checkout as This checkout (your domain)
    participant Paddle
    participant Backend as Your backend or RevenueCat

    App->>Checkout: Open /checkout?price_id=…&app_user_id=… in the browser
    Checkout->>Paddle: Paddle.js opens Express checkout
    Paddle-->>Checkout: checkout.completed
    Checkout->>App: "Open <App>" → NEXT_PUBLIC_APP_REDIRECT_URL?transactionId=txn_…
    Paddle->>Backend: transaction.completed webhook, with custom_data.app_user_id
    Backend-->>App: Access unlocked
```

- **`/checkout`** shows your app's name and icon, a summary of the plan, and Paddle's [Express checkout](https://developer.paddle.com/concepts/sell/express-checkout). On a phone, the pay buttons sit at the bottom of the screen, within reach of the buyer's thumb. On a computer, the page splits into two columns.
- **`/checkout/success`** says "You're all set" and has an "Open <App>" button that takes the buyer back to your app.
- **`/`** is a plain page with your app's name. Nothing links to it; it's there so the bare domain doesn't show a 404.

The checkout never unlocks anything itself. Your app gets access from Paddle's webhooks or from RevenueCat ([step 6](#6-unlock-access)).

## Set it up

### 1. Deploy

Click **Deploy with Vercel** above. Vercel copies this repo to your GitHub account, asks for the three environment variables below, and deploys it.

Start with a [Paddle sandbox account](https://developer.paddle.com/sdks/sandbox), so you can test with test cards and no real money.

### 2. Set the environment variables

| Variable                          | What to set                                                                                                                                                                                                                                                         |
| --------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `NEXT_PUBLIC_PADDLE_CLIENT_TOKEN` | A client-side token from **Paddle > My account > Settings > Authentication > Client-side tokens**. Sandbox tokens start with `test_`, live ones with `live_`. Never use an API key (`pdl_…`) here: anything in a `NEXT_PUBLIC_` variable is visible to every buyer. |
| `NEXT_PUBLIC_PADDLE_ENV`          | `sandbox` or `production`. It must match the token.                                                                                                                                                                                                                 |
| `NEXT_PUBLIC_APP_REDIRECT_URL`    | The URL that opens your app after payment: a custom scheme such as `myapp://purchase-complete`, or a universal link or App Link on another domain. See [choosing a return URL](#choosing-a-return-url).                                                             |

If a variable is missing or wrong, the build stops with a message naming it. These values are built into the page, so after changing one in Vercel, redeploy.

### 3. Add your branding

Edit [`checkout.config.ts`](checkout.config.ts) in your copy of the repo. Every setting is optional:

| Setting                        | What it does                                                                                                                           |
| ------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------- |
| `appName`                      | Your app's name, shown on the checkout and on the "Open <App>" button. Without it, the product name from Paddle is used.               |
| `appIcon`                      | Your app icon: put the file in `public/` and give its name, like `"/app-icon.png"`. Without it, the product image from Paddle is used. |
| `brandColor`                   | A hex colour for the desktop panel behind the plan summary and for the "Open <App>" button.                                            |
| `showNonExpressPaymentMethods` | `true` (the default) shows "Pay another way" under Apple Pay and Google Pay, for card and other methods.                               |
| `defaultTheme`                 | `"light"` or `"dark"`. Your app can override it per buyer with `?theme=`.                                                              |

Set `appName`. Without it, the button reads "Open" plus your product's name, such as "Open Pro Access".

Commit the change, and Vercel redeploys.

### 4. Approve your domain and verify it for Apple Pay

Paddle only opens checkouts on domains you've told it about, and Apple Pay only offers one-tap payment on a domain verified with Apple.

1. **Choose the domain.** A subdomain of your site, such as `checkout.yourapp.com`, looks most trustworthy to buyers. [Add it in Vercel](https://vercel.com/docs/domains/working-with-domains/add-a-domain). The default `*.vercel.app` address also works.
2. **Approve it in Paddle.** In **Paddle > My account > Settings > Website approval**, add the domain. Sandbox domains are approved straight away; live ones are reviewed by Paddle, which can take a few days.
3. **Verify it for Apple Pay.** On the same page, click **Confirm verification** next to the domain. This repo already serves the file Apple checks, at `/.well-known/apple-developer-merchantid-domain-association`. It's [Paddle's file](https://developer.paddle.com/.well-known/apple-developer-merchantid-domain-association), copied as is; if Paddle ever changes it, replace the copy in `public/.well-known/`.
4. **Set a default payment link.** Paddle needs one before it can create transactions. In **Paddle > Checkout > Checkout configuration**, set **Default payment link** to your checkout domain, such as `https://checkout.yourapp.com`.

Buyers and Apple must reach the domain without a login. If you use [Vercel's Deployment Protection](https://vercel.com/docs/deployment-protection), make sure it doesn't cover the domain your app opens.

More detail: [Apple Pay](https://developer.paddle.com/concepts/payment-methods/apple-pay) and [default payment link](https://developer.paddle.com/build/transactions/default-payment-link) in Paddle's docs.

### 5. Open the checkout from your app

Open `https://<your domain>/checkout` with the Paddle price ID of the plan the buyer chose. Open it in the buyer's browser, not a web view inside your app: the return to your app is built for the browser.

**iOS (Swift):**

```swift
import UIKit

func openCheckout(priceId: String, appUserId: String, email: String?) {
    var components = URLComponents(string: "https://checkout.yourapp.com/checkout")!
    var queryItems = [
        URLQueryItem(name: "price_id", value: priceId),
        URLQueryItem(name: "app_user_id", value: appUserId),
        URLQueryItem(name: "theme", value: UITraitCollection.current.userInterfaceStyle == .dark ? "dark" : "light"),
    ]
    if let email {
        queryItems.append(URLQueryItem(name: "user_email", value: email))
    }
    components.queryItems = queryItems
    UIApplication.shared.open(components.url!)
}
```

**Android (Kotlin):**

```kotlin
val uri = Uri.parse("https://checkout.yourapp.com/checkout").buildUpon()
    .appendQueryParameter("price_id", priceId)
    .appendQueryParameter("app_user_id", appUserId)
    .build()
startActivity(Intent(Intent.ACTION_VIEW, uri))
```

#### URL parameters

| Parameter                      | Effect                                                                                                                                |
| ------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------- |
| `price_id`                     | Required. The Paddle price ID (`pri_…`). Separate several with commas to sell them together.                                          |
| `app_user_id`                  | Your user ID. It's saved on the Paddle transaction and subscription as `custom_data.app_user_id`, so you can tell who paid.           |
| `user_email`                   | Prefills the buyer's email.                                                                                                           |
| `country_code`, `postal_code`  | Prefill the buyer's address. Only used together with `user_email`, because Paddle needs an email to accept an address.                |
| `paddle_customer_id`           | An existing Paddle customer (`ctm_…`). Used instead of `user_email` and the address.                                                  |
| `discount_code`, `discount_id` | Applies a discount. If both are given, `discount_code` wins.                                                                          |
| `locale`                       | The language of Paddle's checkout, such as `fr` or `pt-BR`. iOS-style `pt_BR` also works. Without it, the browser's language is used. |
| `theme`                        | `light` or `dark`, overriding `defaultTheme`.                                                                                         |

`transaction_id` isn't supported: the checkout shows a message asking the buyer to open it from the app again. See [prefilling checkout](https://developer.paddle.com/build/checkout/prefill-checkout-properties) for what Paddle does with prefilled details.

#### Choosing a return URL

After payment, the "Open <App>" button opens `NEXT_PUBLIC_APP_REDIRECT_URL` with `transactionId=txn_…` added. Any query string already in the URL is kept.

- **A custom scheme** (`myapp://purchase-complete`) is the simplest. The success page also tries to open it automatically, so the buyer may not need to tap. [Register the scheme](https://developer.apple.com/documentation/xcode/defining-a-custom-url-scheme-for-your-app) in your app (on Android, add an intent filter with the `BROWSABLE` category). Any app can claim the same scheme, so don't treat the URL as proof of anything.
- **A universal link or App Link** (`https://yourapp.com/purchase-complete`) only opens your app, and falls back to that page if the app isn't installed. It needs an [Apple app site association file](https://developer.apple.com/documentation/xcode/supporting-universal-links-in-your-app) or [Android App Links](https://developer.android.com/training/app-links) on that domain. It only opens the app when the buyer taps the button, so the page doesn't open it automatically. Use a different domain from the checkout's: Safari doesn't open the app for a link on the site the buyer is already on.

In a SwiftUI app, `onOpenURL` receives both kinds:

```swift
.onOpenURL { url in
    let transactionId = URLComponents(url: url, resolvingAgainstBaseURL: false)?
        .queryItems?.first { $0.name == "transactionId" }?.value
    // Refresh the user's access from your backend or RevenueCat.
}
```

### 6. Unlock access

Don't unlock anything because the app was opened with a `transactionId`: anyone can open that URL. Unlock from Paddle's records instead, using one of these:

- **Paddle webhooks.** In **Paddle > Events > Notifications**, [add a destination](https://developer.paddle.com/webhooks/about/notification-destinations) on your backend for [`transaction.completed`](https://developer.paddle.com/webhooks/transactions/transaction-completed) and the `subscription.*` events. Read the user from `data.custom_data.app_user_id`, and [verify the signature](https://developer.paddle.com/webhooks/about/signature-verification) on every request.
- **RevenueCat.** [Connect Paddle to RevenueCat](https://www.revenuecat.com/docs/web/integrations/paddle). Under purchase tracking, choose to track new purchases from server notifications and to read the App User ID from a Paddle metadata field, with the key `app_user_id`. Pass the RevenueCat app user ID as `app_user_id`. RevenueCat supports one product per purchase, so open the checkout with a single `price_id`.

### 7. Test, then go live

In sandbox, pay with a [test card](https://developer.paddle.com/sdks/sandbox) such as `4242 4242 4242 4242`, with any future expiry date and any CVC.

To go live, create a live client-side token, set `NEXT_PUBLIC_PADDLE_ENV` to `production`, redeploy, and use your live price IDs in the app. Approve and verify your domain again in your live Paddle account, and set its default payment link.

## Customising

You own the code, so you can change anything. Here's where things live:

| To change                                               | Edit                                                                                                                              |
| ------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| Name, icon, colour, theme, "Pay another way"            | [`checkout.config.ts`](checkout.config.ts)                                                                                        |
| Page colours, light and dark                            | [`src/app/globals.css`](src/app/globals.css)                                                                                      |
| The checkout page layout                                | [`src/components/checkout/checkout-layout.tsx`](src/components/checkout/checkout-layout.tsx)                                      |
| The plan summary ("3 days free", "Then …")              | [`src/lib/plan-summary.ts`](src/lib/plan-summary.ts) and [`plan-summary-view.tsx`](src/components/checkout/plan-summary-view.tsx) |
| Error messages ("This checkout link is missing a plan") | [`src/components/checkout/checkout-message.tsx`](src/components/checkout/checkout-message.tsx)                                    |
| The success page                                        | [`src/components/checkout/success-screen.tsx`](src/components/checkout/success-screen.tsx)                                        |
| The URL parameters, and the options passed to Paddle.js | [`src/lib/checkout-params.ts`](src/lib/checkout-params.ts)                                                                        |
| The return URL                                          | [`src/lib/return-to-app.ts`](src/lib/return-to-app.ts)                                                                            |
| The page at `/`                                         | [`src/app/page.tsx`](src/app/page.tsx)                                                                                            |

The checkout's own text is in English and sits in the component that shows it. Paddle's part of the checkout is translated using `locale`.

## Run it locally

You need Node.js 24 and pnpm.

```bash
pnpm install
cp .env.example .env.local   # then fill in your sandbox token
pnpm dev
```

Open <http://localhost:3000/checkout?price_id=pri_…> with one of your sandbox price IDs. Apple Pay needs HTTPS and a verified domain, so it doesn't appear locally; pay by card instead.

To contribute, see [CONTRIBUTING.md](CONTRIBUTING.md).

## Built with

Next.js 16, React 19, TypeScript, Tailwind CSS 4 and [Paddle.js](https://developer.paddle.com/paddle-js/about).

## Help

For help with Paddle, contact [sellers@paddle.com](mailto:sellers@paddle.com). To report a bug in this starter, [open an issue](https://github.com/PaddleHQ/paddle-mobile-web-payments-starter/issues). To report a security issue, see [SECURITY.md](SECURITY.md).
