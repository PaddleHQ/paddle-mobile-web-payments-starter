"use client";

import { initializePaddle } from "@paddle/paddle-js";
import { useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { checkoutConfig } from "@/lib/config";
import type { Env } from "@/lib/env";
import { paymentLinkTransactionId } from "@/lib/transaction-id";
import { CheckoutMessage } from "./checkout-message";

export function PaymentLink({ env }: { env: Env }) {
  const searchParams = useSearchParams();
  const transactionId = paymentLinkTransactionId(new URLSearchParams(searchParams.toString()));
  const [error, setError] = useState<string | null>(null);
  const started = useRef(false);

  useEffect(() => {
    // Strict Mode runs effects twice in development; Paddle.js must only open one checkout.
    if (!transactionId || started.current) return;
    started.current = true;

    // Paddle.js opens the checkout for ?_ptxn= by itself once it's initialized.
    initializePaddle({
      token: env.paddleClientToken,
      environment: env.paddleEnvironment,
      checkout: { settings: { theme: checkoutConfig.defaultTheme } },
    })
      .then((paddle) => {
        if (!paddle) throw new Error("Paddle.js couldn't be loaded.");
      })
      .catch((cause: unknown) => setError(cause instanceof Error ? cause.message : String(cause)));
  }, [transactionId, env]);

  return error === null ? null : <CheckoutMessage reason="payment_link_error" detail={error || undefined} />;
}
