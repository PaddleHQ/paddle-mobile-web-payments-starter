export type CheckoutConfig = {
  appName?: string;
  appIcon?: string;
  brandColor?: `#${string}`;
  showNonExpressPaymentMethods?: boolean;
  defaultTheme?: "light" | "dark";
};

export function defineCheckoutConfig(config: CheckoutConfig): CheckoutConfig {
  return config;
}
