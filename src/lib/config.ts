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
  return {
    appName: blankToUndefined(config.appName),
    appIcon: resolveAppIcon(config.appIcon),
    brandColor: blankToUndefined(config.brandColor),
    showNonExpressPaymentMethods: config.showNonExpressPaymentMethods ?? true,
    defaultTheme: config.defaultTheme ?? "light",
  };
}

function resolveAppIcon(value: string | undefined): string | undefined {
  const appIcon = blankToUndefined(value);
  if (!appIcon) return undefined;
  if (/^[a-z][a-z0-9+.-]*:/i.test(appIcon)) {
    throw new Error(`appIcon in checkout.config.ts must be a file in public/, like "/app-icon.png". Got "${appIcon}".`);
  }
  // Files in public/ are served from the site root, so "public/app-icon.png" lives at "/app-icon.png".
  return `/${appIcon.replace(/^\/?(public\/)?/, "")}`;
}

function blankToUndefined(value: string | undefined): string | undefined {
  const trimmed = value?.trim();
  return trimmed ? trimmed : undefined;
}

export const checkoutConfig = resolveCheckoutConfig(userConfig);
