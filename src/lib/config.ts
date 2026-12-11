import userConfig from "../../checkout.config";
import type { CheckoutConfig } from "./config-schema";

export type ResolvedCheckoutConfig = {
  appName?: string;
  appIcon?: string;
  brandColor?: string;
  showNonExpressPaymentMethods: boolean;
  defaultTheme: "light" | "dark";
};

export function resolveCheckoutConfig(config: CheckoutConfig): ResolvedCheckoutConfig {
  const appIcon = blankToUndefined(config.appIcon);
  return {
    appName: blankToUndefined(config.appName),
    appIcon: appIcon && !appIcon.startsWith("/") ? `/${appIcon}` : appIcon,
    brandColor: blankToUndefined(config.brandColor),
    showNonExpressPaymentMethods: config.showNonExpressPaymentMethods ?? true,
    defaultTheme: config.defaultTheme ?? "light",
  };
}

function blankToUndefined(value: string | undefined): string | undefined {
  const trimmed = value?.trim();
  return trimmed ? trimmed : undefined;
}

export const checkoutConfig = resolveCheckoutConfig(userConfig);
