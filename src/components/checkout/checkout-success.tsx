"use client";

import { useSearchParams } from "next/navigation";
import { useEffect, useMemo, useRef } from "react";
import { checkoutConfig } from "@/lib/config";
import type { Env } from "@/lib/env";
import { buildReturnUrl, opensAppAutomatically, parseSuccessParams } from "@/lib/return-to-app";
import { SuccessScreen } from "./success-screen";
import { useThemeParam } from "./use-theme-param";

export function CheckoutSuccess({ env }: { env: Env }) {
  const searchParams = useSearchParams();
  const { transactionId, productName, theme } = useMemo(
    () => parseSuccessParams(new URLSearchParams(searchParams.toString())),
    [searchParams],
  );
  const returnUrl = buildReturnUrl(env.appRedirectUrl, transactionId);
  const autoOpened = useRef(false);

  useThemeParam(theme);

  useEffect(() => {
    // Strict Mode runs effects twice in development; open the app once.
    if (!transactionId || autoOpened.current || !opensAppAutomatically(returnUrl)) return;
    autoOpened.current = true;
    window.location.assign(returnUrl);
  }, [transactionId, returnUrl]);

  return (
    <SuccessScreen
      state={transactionId ? "confirmed" : "unconfirmed"}
      appName={checkoutConfig.appName ?? productName ?? "the app"}
      returnUrl={returnUrl}
    />
  );
}
