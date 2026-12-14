import type { CheckoutEventsData, PaddleEventData } from "@paddle/paddle-js";

export type CheckoutEventAction =
  | { type: "summary"; data: CheckoutEventsData }
  | { type: "completed"; transactionId?: string; productName?: string }
  | { type: "error"; detail?: string };

// Totals change on customer, item and discount events too, not only checkout.updated.
export function actionForCheckoutEvent(event: PaddleEventData): CheckoutEventAction | undefined {
  if (event.name === "checkout.completed") {
    return {
      type: "completed",
      transactionId: event.data?.transaction_id || undefined,
      productName: event.data?.items[0]?.product.name || undefined,
    };
  }
  if (event.name === "checkout.error") return { type: "error", detail: event.detail };
  if (event.data) return { type: "summary", data: event.data };
  return undefined;
}
