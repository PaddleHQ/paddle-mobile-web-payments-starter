import type { CheckoutCustomer, CheckoutOpenOptions, CheckoutSettings } from "@paddle/paddle-js";
import type { ResolvedCheckoutConfig } from "./config";

export const CHECKOUT_FRAME_CLASS = "paddle-checkout-frame";
export const CHECKOUT_FRAME_INITIAL_HEIGHT = 450;

export type CheckoutParams = {
  priceIds: string[];
  appUserId?: string;
  email?: string;
  customerId?: string;
  countryCode?: string;
  postalCode?: string;
  discountCode?: string;
  discountId?: string;
  locale?: string;
  theme?: "light" | "dark";
};

export type ParseResult =
  { ok: true; params: CheckoutParams } | { ok: false; reason: "missing_price" | "transaction_id_unsupported" };

export function parseCheckoutParams(search: URLSearchParams): ParseResult {
  const read = (name: string) => search.get(name)?.trim() || undefined;

  if (read("transaction_id")) return { ok: false, reason: "transaction_id_unsupported" };

  const priceIds = [
    ...new Set(
      (read("price_id") ?? "")
        .split(",")
        .map((id) => id.trim())
        .filter(Boolean),
    ),
  ];
  if (priceIds.length === 0) return { ok: false, reason: "missing_price" };

  const theme = read("theme");
  const params: CheckoutParams = {
    priceIds,
    appUserId: read("app_user_id"),
    email: read("user_email"),
    customerId: read("paddle_customer_id"),
    countryCode: read("country_code")?.toUpperCase(),
    postalCode: read("postal_code"),
    discountCode: read("discount_code"),
    discountId: read("discount_id"),
    locale: canonicalLocale(read("locale")),
    theme: theme === "light" || theme === "dark" ? theme : undefined,
  };

  return { ok: true, params: withoutUndefined(params) };
}

export function buildCheckoutOpenOptions(
  params: CheckoutParams,
  config: Pick<ResolvedCheckoutConfig, "showNonExpressPaymentMethods" | "defaultTheme">,
): CheckoutOpenOptions {
  const settings: CheckoutSettings = {
    variant: "express",
    displayMode: "inline",
    frameTarget: CHECKOUT_FRAME_CLASS,
    frameInitialHeight: CHECKOUT_FRAME_INITIAL_HEIGHT,
    frameStyle: "width: 100%; min-width: 312px; background-color: transparent; border: none;",
    showNonExpressPaymentMethods: config.showNonExpressPaymentMethods,
    theme: params.theme ?? config.defaultTheme,
    ...(params.locale && { locale: params.locale }),
  };

  const customer = buildCustomer(params);
  const discount = params.discountCode
    ? { discountCode: params.discountCode }
    : params.discountId
      ? { discountId: params.discountId }
      : {};

  return {
    items: params.priceIds.map((priceId) => ({ priceId, quantity: 1 })),
    settings,
    ...(customer && { customer }),
    ...(params.appUserId && { customData: { app_user_id: params.appUserId } }),
    ...discount,
  };
}

function buildCustomer(params: CheckoutParams): CheckoutCustomer | undefined {
  if (params.customerId) return { id: params.customerId };
  if (!params.email) return undefined;

  // Paddle only accepts a prefilled address alongside an email or customer ID.
  const address = withoutUndefined({ countryCode: params.countryCode, postalCode: params.postalCode });
  return Object.keys(address).length > 0 ? { email: params.email, address } : { email: params.email };
}

// iOS and Android report locales as en_US; Intl and Paddle expect en-US.
function canonicalLocale(value: string | undefined): string | undefined {
  if (!value) return undefined;
  try {
    return Intl.getCanonicalLocales(value.replaceAll("_", "-"))[0];
  } catch {
    return undefined;
  }
}

function withoutUndefined<T extends object>(value: T): T {
  return Object.fromEntries(Object.entries(value).filter(([, v]) => v !== undefined)) as T;
}
