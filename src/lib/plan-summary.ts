import type { CheckoutEventsData, CheckoutEventsTimePeriod } from "@paddle/paddle-js";

export type PlanSummary = {
  productName: string;
  productImageUrl?: string;
  headline: string;
  recurringLine?: string;
  dueToday: string;
  moreItems: number;
};

export function summarizeCheckout(data: CheckoutEventsData, locale: string): PlanSummary {
  const [firstItem, ...otherItems] = data.items;
  const money = (amount: number) =>
    new Intl.NumberFormat(locale, { style: "currency", currency: data.currency_code }).format(amount);

  const dueToday = money(data.totals.total);
  const trial = firstItem?.trial_period;
  const billingCycle = firstItem?.billing_cycle;
  const recurringTotal = data.recurring_totals?.total;

  let recurringLine: string | undefined;
  if (billingCycle && recurringTotal !== undefined) {
    const price = `${money(recurringTotal)}${perCycle(billingCycle)}`;
    recurringLine = trial ? `Then ${price}. Cancel anytime.` : `Renews at ${price}. Cancel anytime.`;
  }

  return {
    productName: firstItem?.product.name ?? "",
    productImageUrl: firstItem?.product.image_url || undefined,
    headline: trial ? `${period(trial)} free` : dueToday,
    recurringLine,
    dueToday,
    moreItems: otherItems.length,
  };
}

function period({ frequency, interval }: CheckoutEventsTimePeriod): string {
  return `${frequency} ${interval}${frequency === 1 ? "" : "s"}`;
}

function perCycle(cycle: CheckoutEventsTimePeriod): string {
  return cycle.frequency === 1 ? `/${cycle.interval}` : ` every ${period(cycle)}`;
}
