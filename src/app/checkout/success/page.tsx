import { Suspense } from "react";
import { CheckoutSuccess } from "@/components/checkout/checkout-success";
import { SuccessScreen } from "@/components/checkout/success-screen";
import { getEnv } from "@/lib/env";

export default function CheckoutSuccessPage() {
  const env = getEnv();
  return (
    <Suspense fallback={<SuccessScreen state="loading" />}>
      <CheckoutSuccess env={env} />
    </Suspense>
  );
}
