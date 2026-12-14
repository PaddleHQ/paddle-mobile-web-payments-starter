export const SUCCESS_PATH = "/checkout/success";

export type SuccessParams = {
  transactionId?: string;
  productName?: string;
  theme?: "light" | "dark";
};

const TRANSACTION_ID = /^txn_[a-z0-9]+$/;

export function buildReturnUrl(redirectUrl: string, transactionId: string | undefined): string {
  if (!transactionId) return redirectUrl;
  const url = new URL(redirectUrl);
  // Append instead of using searchParams.set, which re-encodes the existing query (%20 becomes +).
  const param = `transactionId=${encodeURIComponent(transactionId)}`;
  url.search = url.search.length > 1 ? `${url.search}&${param}` : param;
  return url.toString();
}

// A script can open a custom scheme, but a scripted navigation to a universal link
// loads the website instead of the app, so those wait for the buyer's tap.
export function opensAppAutomatically(redirectUrl: string): boolean {
  const { protocol } = new URL(redirectUrl);
  return protocol !== "https:" && protocol !== "http:";
}

export function successPath({ transactionId, productName, theme }: SuccessParams): string {
  const search = new URLSearchParams();
  if (transactionId) search.set("transaction_id", transactionId);
  if (productName) search.set("product", productName);
  if (theme) search.set("theme", theme);
  const query = search.toString();
  return query ? `${SUCCESS_PATH}?${query}` : SUCCESS_PATH;
}

export function parseSuccessParams(search: URLSearchParams): SuccessParams {
  const transactionId = search.get("transaction_id")?.trim();
  const productName = search.get("product")?.trim();
  const theme = search.get("theme");
  return {
    transactionId: transactionId && TRANSACTION_ID.test(transactionId) ? transactionId : undefined,
    productName: productName || undefined,
    theme: theme === "light" || theme === "dark" ? theme : undefined,
  };
}
