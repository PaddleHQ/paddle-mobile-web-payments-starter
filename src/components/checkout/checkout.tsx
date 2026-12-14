"use client";

import { initializePaddle, type PaddleEventData } from "@paddle/paddle-js";
import { useSearchParams } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { actionForCheckoutEvent } from "@/lib/checkout-events";
import { buildCheckoutOpenOptions, CHECKOUT_FRAME_CLASS, parseCheckoutParams } from "@/lib/checkout-params";
import { checkoutConfig } from "@/lib/config";
import type { Env } from "@/lib/env";
import { summarizeCheckout, type PlanSummary } from "@/lib/plan-summary";
import { CheckoutLayout } from "./checkout-layout";
import { CheckoutMessage } from "./checkout-message";

export function Checkout({ env }: { env: Env }) {
  const searchParams = useSearchParams();
  const parsed = useMemo(() => parseCheckoutParams(new URLSearchParams(searchParams.toString())), [searchParams]);

  const [summary, setSummary] = useState<PlanSummary | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [completed, setCompleted] = useState(false);
  const started = useRef(false);

  const theme = parsed.ok ? parsed.params.theme : undefined;
  useEffect(() => {
    if (theme) document.documentElement.classList.toggle("dark", theme === "dark");
  }, [theme]);

  useEffect(() => {
    if (!parsed.ok && parsed.reason === "transaction_id_unsupported") {
      console.error("This checkout doesn't support transaction_id. Open it with price_id instead.");
    }
  }, [parsed]);

  useEffect(() => {
    // Strict Mode runs effects twice in development; Paddle.js must only open one checkout.
    if (!parsed.ok || started.current) return;
    started.current = true;
    const { params } = parsed;

    const onEvent = (event: PaddleEventData) => {
      const action = actionForCheckoutEvent(event);
      if (action?.type === "summary") setSummary(summarizeCheckout(action.data, params.locale ?? navigator.language));
      else if (action?.type === "completed") setCompleted(true);
      else if (action?.type === "error") setError(action.detail ?? "");
    };

    initializePaddle({ token: env.paddleClientToken, environment: env.paddleEnvironment, eventCallback: onEvent })
      .then((paddle) => {
        if (!paddle) throw new Error("Paddle.js couldn't be loaded.");
        paddle.Checkout.open(buildCheckoutOpenOptions(params, checkoutConfig));
      })
      .catch((cause: unknown) => setError(cause instanceof Error ? cause.message : String(cause)));
  }, [parsed, env]);

  if (!parsed.ok) {
    return (
      <main className="flex min-h-dvh items-center justify-center px-6">
        <CheckoutMessage reason={parsed.reason} />
      </main>
    );
  }

  return (
    <CheckoutLayout summary={summary}>
      {error !== null && <CheckoutMessage reason="checkout_error" detail={error || undefined} />}
      {completed ? (
        <p role="status" className="py-12 text-center text-lg font-semibold">
          Payment complete
        </p>
      ) : (
        <div className={CHECKOUT_FRAME_CLASS} />
      )}
    </CheckoutLayout>
  );
}
