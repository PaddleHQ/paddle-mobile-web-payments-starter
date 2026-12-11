import type { CheckoutEventsData, PaddleEventData } from "@paddle/paddle-js";
import { describe, expect, it } from "vitest";
import { actionForCheckoutEvent } from "./checkout-events";

const data = { currency_code: "USD" } as CheckoutEventsData;
const event = (name: string, extra: Partial<PaddleEventData> = {}) => ({ name, ...extra }) as PaddleEventData;

describe("actionForCheckoutEvent", () => {
  it.each([
    "checkout.loaded",
    "checkout.updated",
    "checkout.customer.updated",
    "checkout.items.updated",
    "checkout.discount.applied",
  ])("refreshes the summary from %s", (name) => {
    expect(actionForCheckoutEvent(event(name, { data }))).toEqual({ type: "summary", data });
  });

  it("marks the checkout complete without touching the summary", () => {
    expect(actionForCheckoutEvent(event("checkout.completed", { data }))).toEqual({ type: "completed" });
  });

  it("reports an error with its detail", () => {
    expect(actionForCheckoutEvent(event("checkout.error", { detail: "Invalid price" }))).toEqual({
      type: "error",
      detail: "Invalid price",
    });
  });

  it("ignores events without checkout data", () => {
    expect(actionForCheckoutEvent(event("checkout.payment.selected"))).toBeUndefined();
  });
});
