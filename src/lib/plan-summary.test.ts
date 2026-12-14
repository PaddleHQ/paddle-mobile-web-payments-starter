import type { CheckoutEventsData } from "@paddle/paddle-js";
import { describe, expect, it } from "vitest";
import { summarizeCheckout } from "./plan-summary";

type ItemOverrides = Partial<CheckoutEventsData["items"][number]>;

function item(overrides: ItemOverrides = {}) {
  return {
    price_id: "pri_a",
    price_name: "Yearly",
    quantity: 1,
    product: { id: "pro_a", name: "Acme Pro" },
    totals: { subtotal: 59.99, discount: 0, tax: 0, total: 59.99 },
    ...overrides,
  };
}

function fixture(overrides: Partial<CheckoutEventsData> = {}, itemOverrides: ItemOverrides = {}): CheckoutEventsData {
  return {
    currency_code: "USD",
    items: [item(itemOverrides)],
    totals: { subtotal: 59.99, discount: 0, tax: 0, total: 59.99 },
    ...overrides,
  } as CheckoutEventsData;
}

const recurring = (total: number) => ({ subtotal: total, discount: 0, tax: 0, total });

describe("summarizeCheckout", () => {
  it("leads with the free trial and states what follows", () => {
    const data = fixture({ totals: recurring(0), recurring_totals: recurring(59.99) }, {
      trial_period: { interval: "day", frequency: 7 },
      billing_cycle: { interval: "year", frequency: 1 },
    } as ItemOverrides);
    expect(summarizeCheckout(data, "en-US")).toEqual({
      productName: "Acme Pro",
      productImageUrl: undefined,
      headline: "7 days free",
      recurringLine: "Then $59.99/year. Cancel anytime.",
      dueToday: "$0.00",
      moreItems: 0,
    });
  });

  it("leads with today's price when there is no trial", () => {
    const data = fixture({ totals: recurring(9.99), recurring_totals: recurring(9.99) }, {
      billing_cycle: { interval: "month", frequency: 1 },
    } as ItemOverrides);
    const summary = summarizeCheckout(data, "en-US");
    expect(summary.headline).toBe("$9.99");
    expect(summary.recurringLine).toBe("Renews at $9.99/month. Cancel anytime.");
    expect(summary.dueToday).toBe("$9.99");
  });

  it("describes billing every few months", () => {
    const data = fixture({ totals: recurring(24.99), recurring_totals: recurring(24.99) }, {
      billing_cycle: { interval: "month", frequency: 3 },
    } as ItemOverrides);
    expect(summarizeCheckout(data, "en-US").recurringLine).toBe("Renews at $24.99 every 3 months. Cancel anytime.");
  });

  it.each([
    [{ interval: "month", frequency: 1 }, "1 month free"],
    [{ interval: "week", frequency: 2 }, "2 weeks free"],
  ])("names a %o trial", (trial_period, headline) => {
    const data = fixture({ totals: recurring(0), recurring_totals: recurring(9.99) }, {
      trial_period,
      billing_cycle: { interval: "month", frequency: 1 },
    } as ItemOverrides);
    expect(summarizeCheckout(data, "en-US").headline).toBe(headline);
  });

  it("shows no recurring line for a one-time price", () => {
    const summary = summarizeCheckout(fixture(), "en-US");
    expect(summary.recurringLine).toBeUndefined();
    expect(summary.headline).toBe("$59.99");
    expect(summary.dueToday).toBe("$59.99");
  });

  it("counts the extra items", () => {
    const data = fixture({
      items: [
        item(),
        item({ product: { id: "pro_b", name: "Add-on" } }),
        item({ product: { id: "pro_c", name: "More" } }),
      ],
    });
    const summary = summarizeCheckout(data, "en-US");
    expect(summary.productName).toBe("Acme Pro");
    expect(summary.moreItems).toBe(2);
  });

  it("passes through the product image", () => {
    const data = fixture({}, { product: { id: "pro_a", name: "Acme Pro", image_url: "https://img.example/a.png" } });
    expect(summarizeCheckout(data, "en-US").productImageUrl).toBe("https://img.example/a.png");
  });

  it("formats money for the buyer's locale and currency", () => {
    const dueToday = summarizeCheckout(
      fixture({ currency_code: "EUR" } as Partial<CheckoutEventsData>),
      "de-DE",
    ).dueToday;
    expect(dueToday).toContain("€");
    expect(dueToday).toContain("59,99");
  });
});
