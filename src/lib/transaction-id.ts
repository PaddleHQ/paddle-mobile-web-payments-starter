const TRANSACTION_ID = /^txn_[a-z0-9]+$/;

export function isTransactionId(value: string | undefined): value is string {
  return value !== undefined && TRANSACTION_ID.test(value);
}

// Paddle's payment links and "update payment method" emails open the default payment link with ?_ptxn=.
export function paymentLinkTransactionId(search: URLSearchParams): string | undefined {
  const value = search.get("_ptxn")?.trim();
  return isTransactionId(value) ? value : undefined;
}
