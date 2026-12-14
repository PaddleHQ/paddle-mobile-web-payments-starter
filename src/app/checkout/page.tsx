import { Suspense } from "react";
import { Checkout } from "@/components/checkout/checkout";
import { CheckoutLayout } from "@/components/checkout/checkout-layout";
import { getEnv } from "@/lib/env";

export default function CheckoutPage() {
  const env = getEnv();
  return (
    <Suspense fallback={<CheckoutLayout summary={null}>{null}</CheckoutLayout>}>
      <Checkout env={env} />
    </Suspense>
  );
}
