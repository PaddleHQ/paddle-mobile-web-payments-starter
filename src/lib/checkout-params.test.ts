import { describe, expect, it } from "vitest";
import { buildCheckoutOpenOptions, parseCheckoutParams, type CheckoutParams } from "./checkout-params";

function parse(query: string) {
  return parseCheckoutParams(new URLSearchParams(query));
}

function parsedParams(query: string): CheckoutParams {
  const result = parse(query);
  if (!result.ok) throw new Error(`expected ${query} to parse`);
  return result.params;
}

const defaults = { showNonExpressPaymentMethods: true, defaultTheme: "light" as const };

const fullParams: CheckoutParams = {
  priceIds: ["pri_a"],
  appUserId: "u1",
  email: "a@b.co",
  customerId: "ctm_1",
  countryCode: "GB",
  postalCode: "SW1A 1AA",
  discountCode: "SAVE",
  discountId: "dsc_1",
  locale: "fr",
  theme: "dark",
};

describe("parseCheckoutParams", () => {
  it("reads a single price", () => {
    expect(parse("price_id=pri_a")).toEqual({ ok: true, params: { priceIds: ["pri_a"] } });
  });

  it("splits comma-separated prices and drops blanks", () => {
    expect(parsedParams("price_id= pri_a , ,pri_b ").priceIds).toEqual(["pri_a", "pri_b"]);
  });

  it("drops repeated prices", () => {
    expect(parsedParams("price_id=pri_a,pri_b,pri_a").priceIds).toEqual(["pri_a", "pri_b"]);
  });

  it.each(["", "price_id=%20,%20"])("reports a missing price for %j", (query) => {
    expect(parse(query)).toEqual({ ok: false, reason: "missing_price" });
  });

  it.each(["price_id=pri_a&transaction_id=txn_1", "transaction_id=txn_1"])("rejects transaction_id in %j", (query) => {
    expect(parse(query)).toEqual({ ok: false, reason: "transaction_id_unsupported" });
  });

  it("maps and trims every supported param", () => {
    const query =
      "price_id=pri_a&app_user_id=u1&user_email=a@b.co&paddle_customer_id=ctm_1&country_code=gb" +
      "&postal_code=SW1A 1AA&discount_code=SAVE&discount_id=dsc_1&locale=fr&theme=dark";
    expect(parsedParams(query)).toEqual(fullParams);
  });

  it.each([
    ["en_US", "en-US"],
    ["pt-br", "pt-BR"],
  ])("normalises the locale %j to %j", (locale, expected) => {
    expect(parsedParams(`price_id=pri_a&locale=${locale}`).locale).toBe(expected);
  });

  it("ignores a locale that isn't a language tag", () => {
    expect(parsedParams("price_id=pri_a&locale=not a locale").locale).toBeUndefined();
  });

  it("ignores an unknown theme", () => {
    expect(parsedParams("price_id=pri_a&theme=blue").theme).toBeUndefined();
  });

  it("treats empty values as unset", () => {
    expect(parsedParams("price_id=pri_a&user_email=").email).toBeUndefined();
  });
});

describe("buildCheckoutOpenOptions", () => {
  it("opens an inline Express checkout for every price", () => {
    const options = buildCheckoutOpenOptions({ priceIds: ["pri_a", "pri_b"] }, defaults);
    expect(Object.keys(options)).toEqual(["items", "settings"]);
    expect(options.items).toEqual([
      { priceId: "pri_a", quantity: 1 },
      { priceId: "pri_b", quantity: 1 },
    ]);
    expect(options.settings).toEqual({
      variant: "express",
      displayMode: "inline",
      frameTarget: "paddle-checkout-frame",
      frameInitialHeight: 450,
      frameStyle: "width: 100%; min-width: 312px; background-color: transparent; border: none;",
      showNonExpressPaymentMethods: true,
      theme: "light",
    });
  });

  it("prefers the customer ID over the email", () => {
    const options = buildCheckoutOpenOptions({ priceIds: ["pri_a"], customerId: "ctm_1", email: "a@b.co" }, defaults);
    expect(options.customer).toEqual({ id: "ctm_1" });
  });

  it("prefills the address alongside an email", () => {
    const options = buildCheckoutOpenOptions(
      { priceIds: ["pri_a"], email: "a@b.co", countryCode: "GB", postalCode: "SW1A 1AA" },
      defaults,
    );
    expect(options.customer).toEqual({ email: "a@b.co", address: { countryCode: "GB", postalCode: "SW1A 1AA" } });
  });

  it("drops an address that has no email or customer ID", () => {
    const options = buildCheckoutOpenOptions(
      { priceIds: ["pri_a"], countryCode: "GB", postalCode: "SW1A 1AA" },
      defaults,
    );
    expect(options).not.toHaveProperty("customer");
  });

  it("passes the app user ID as custom data", () => {
    const options = buildCheckoutOpenOptions({ priceIds: ["pri_a"], appUserId: "u1" }, defaults);
    expect(options.customData).toEqual({ app_user_id: "u1" });
  });

  it("uses the discount code when both discount params are given", () => {
    const options = buildCheckoutOpenOptions(
      { priceIds: ["pri_a"], discountCode: "SAVE", discountId: "dsc_1" },
      defaults,
    );
    expect(options.discountCode).toBe("SAVE");
    expect(options).not.toHaveProperty("discountId");
  });

  it("uses the discount ID on its own", () => {
    const options = buildCheckoutOpenOptions({ priceIds: ["pri_a"], discountId: "dsc_1" }, defaults);
    expect(options.discountId).toBe("dsc_1");
  });

  it("lets the link's theme and locale override the defaults", () => {
    const options = buildCheckoutOpenOptions({ priceIds: ["pri_a"], theme: "dark", locale: "fr" }, defaults);
    expect(options.settings?.theme).toBe("dark");
    expect(options.settings?.locale).toBe("fr");
  });

  it("leaves the locale to Paddle when none is given", () => {
    expect(buildCheckoutOpenOptions({ priceIds: ["pri_a"] }, defaults).settings).not.toHaveProperty("locale");
  });

  it("can hide the non-Express payment methods", () => {
    const options = buildCheckoutOpenOptions(
      { priceIds: ["pri_a"] },
      { ...defaults, showNonExpressPaymentMethods: false },
    );
    expect(options.settings?.showNonExpressPaymentMethods).toBe(false);
  });

  it("never sends options that Express rejects", () => {
    const options = buildCheckoutOpenOptions(fullParams, defaults);
    for (const key of ["customerAuthToken", "savedPaymentMethodId", "upsell", "transactionId"]) {
      expect(options).not.toHaveProperty(key);
    }
    expect(options.settings).not.toHaveProperty("allowedPaymentMethods");
  });
});
