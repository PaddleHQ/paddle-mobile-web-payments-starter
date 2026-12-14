export type CheckoutMessageReason =
  "missing_price" | "transaction_id_unsupported" | "checkout_error" | "payment_link_error";

const COPY: Record<CheckoutMessageReason, { title: string; body: string }> = {
  missing_price: {
    title: "This checkout link is missing a plan.",
    body: "Go back to the app and choose your plan again.",
  },
  transaction_id_unsupported: {
    title: "This checkout link isn't supported.",
    body: "Open checkout from the app again. If this keeps happening, contact the app's support team.",
  },
  checkout_error: {
    title: "Something went wrong loading checkout.",
    body: "Go back to the app and try again.",
  },
  payment_link_error: {
    title: "Something went wrong loading checkout.",
    body: "Open the link you were sent again. If this keeps happening, contact the app's support team.",
  },
};

export function CheckoutMessage({ reason, detail }: { reason: CheckoutMessageReason; detail?: string }) {
  const { title, body } = COPY[reason];
  return (
    <div role="alert" className="flex flex-col gap-2 text-center">
      <p className="text-lg font-semibold">{title}</p>
      <p className="text-muted text-sm">{body}</p>
      {detail && (
        <details className="text-muted text-xs">
          <summary className="cursor-pointer">Details</summary>
          <p className="mt-1">{detail}</p>
        </details>
      )}
    </div>
  );
}
