import Image from "next/image";
import { Suspense } from "react";
import { PaymentLink } from "@/components/checkout/payment-link";
import { checkoutConfig } from "@/lib/config";
import { getEnv } from "@/lib/env";

// The README has sellers set Paddle's default payment link to this page, so it also opens ?_ptxn= links.
export default function Home() {
  const { appName, appIcon } = checkoutConfig;
  const env = getEnv();
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-3 px-6 text-center">
      {appIcon && <Image src={appIcon} alt="" width={64} height={64} className="rounded-2xl" priority />}
      <h1 className="text-2xl font-semibold tracking-tight">{appName ?? "Secure checkout"}</h1>
      <p className="text-muted text-sm">Secure checkout by Paddle</p>
      <Suspense fallback={null}>
        <PaymentLink env={env} />
      </Suspense>
    </main>
  );
}
