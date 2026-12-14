import type { CheckoutEventsData, PaddleEventData } from "@paddle/paddle-js";

export type CheckoutEventAction =
  { type: "summary"; data: CheckoutEventsData } | { type: "completed" } | { type: "error"; detail?: string };

// Totals change on customer, item and discount events too, not only checkout.updated.
export function actionForCheckoutEvent(event: PaddleEventData): CheckoutEventAction | undefined {
  if (event.name === "checkout.completed") return { type: "completed" };
  if (event.name === "checkout.error") return { type: "error", detail: event.detail };
  if (event.data) return { type: "summary", data: event.data };
  return undefined;
}
