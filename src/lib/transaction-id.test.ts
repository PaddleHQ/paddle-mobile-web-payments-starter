import { describe, expect, it } from "vitest";
import { isTransactionId, paymentLinkTransactionId } from "./transaction-id";

describe("isTransactionId", () => {
  it("accepts a Paddle transaction ID", () => {
    expect(isTransactionId("txn_01h2b0qpjc0xt8k5aw6nsdec4p")).toBe(true);
  });

  it.each([undefined, "", "txn_", "txn_01abc&x=1", "TXN_01ABC", "pri_01abc"])("rejects %s", (value) => {
    expect(isTransactionId(value)).toBe(false);
  });
});

describe("paymentLinkTransactionId", () => {
  it("reads the transaction from a Paddle payment link", () => {
    expect(paymentLinkTransactionId(new URLSearchParams("_ptxn=txn_01h2b0qpjc0xt8k5aw6nsdec4p"))).toBe(
      "txn_01h2b0qpjc0xt8k5aw6nsdec4p",
    );
  });

  it("ignores a page without one, or with something else in it", () => {
    expect(paymentLinkTransactionId(new URLSearchParams(""))).toBeUndefined();
    expect(paymentLinkTransactionId(new URLSearchParams("_ptxn=<script>"))).toBeUndefined();
    expect(paymentLinkTransactionId(new URLSearchParams("transaction_id=txn_01abc"))).toBeUndefined();
  });
});
