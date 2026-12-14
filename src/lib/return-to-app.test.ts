import { describe, expect, it } from "vitest";
import { buildReturnUrl, opensAppAutomatically, parseSuccessParams, successPath } from "./return-to-app";

describe("buildReturnUrl", () => {
  it("adds transactionId to a custom scheme", () => {
    expect(buildReturnUrl("myapp://purchase-complete", "txn_01abc")).toBe(
      "myapp://purchase-complete?transactionId=txn_01abc",
    );
  });

  it("keeps a query string that's already there, encoding and all", () => {
    expect(buildReturnUrl("myapp://done?source=web&note=a%20b", "txn_01abc")).toBe(
      "myapp://done?source=web&note=a%20b&transactionId=txn_01abc",
    );
  });

  it("puts transactionId before the fragment of a universal link", () => {
    expect(buildReturnUrl("https://example.com/done?x=1#paid", "txn_01abc")).toBe(
      "https://example.com/done?x=1&transactionId=txn_01abc#paid",
    );
  });

  it("handles a trailing question mark", () => {
    expect(buildReturnUrl("myapp://done?", "txn_01abc")).toBe("myapp://done?transactionId=txn_01abc");
  });

  it("returns the configured URL unchanged without a transaction", () => {
    expect(buildReturnUrl("myapp://done?a=1", undefined)).toBe("myapp://done?a=1");
  });
});

describe("opensAppAutomatically", () => {
  it("is true for a custom scheme", () => {
    expect(opensAppAutomatically("myapp://purchase-complete")).toBe(true);
  });

  it("is false for a universal link, which needs a tap to open the app", () => {
    expect(opensAppAutomatically("https://example.com/done")).toBe(false);
    expect(opensAppAutomatically("http://example.com/done")).toBe(false);
  });
});

describe("successPath and parseSuccessParams", () => {
  it("round-trips the transaction, product name and theme", () => {
    const path = successPath({ transactionId: "txn_01abc", productName: "Pro & Plus", theme: "dark" });
    expect(path.startsWith("/checkout/success?")).toBe(true);
    const search = new URLSearchParams(path.split("?")[1]);
    expect(parseSuccessParams(search)).toEqual({
      transactionId: "txn_01abc",
      productName: "Pro & Plus",
      theme: "dark",
    });
  });

  it("leaves out values it doesn't have", () => {
    expect(successPath({ transactionId: "txn_01abc" })).toBe("/checkout/success?transaction_id=txn_01abc");
  });

  it("drops a transaction ID that isn't a Paddle transaction ID", () => {
    for (const value of ["", "abc", "txn_", "txn_01abc&x=1", "pri_01abc"]) {
      expect(parseSuccessParams(new URLSearchParams({ transaction_id: value })).transactionId).toBeUndefined();
    }
  });

  it("drops an unknown theme and a blank product name", () => {
    expect(parseSuccessParams(new URLSearchParams({ theme: "blue", product: "  " }))).toEqual({
      transactionId: undefined,
      productName: undefined,
      theme: undefined,
    });
  });
});
