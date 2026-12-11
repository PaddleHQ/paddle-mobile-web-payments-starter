import type { CSSProperties, ReactNode } from "react";
import { textToneOn } from "@/lib/brand-color";
import { CHECKOUT_FRAME_INITIAL_HEIGHT } from "@/lib/checkout-params";
import { checkoutConfig } from "@/lib/config";
import type { PlanSummary } from "@/lib/plan-summary";
import { AppIdentity } from "./app-identity";
import { PlanSummaryView } from "./plan-summary-view";

const { brandColor } = checkoutConfig;
const panelClassName = brandColor
  ? `md:bg-(--brand) ${textToneOn(brandColor) === "light" ? "md:text-white" : "md:text-zinc-900"}`
  : "md:bg-zinc-100 md:dark:bg-zinc-900";

export function CheckoutLayout({ summary, children }: { summary: PlanSummary | null; children: ReactNode }) {
  return (
    <main className="flex min-h-dvh flex-col md:grid md:grid-cols-2">
      <section
        className={`flex flex-col gap-8 pt-8 pr-[max(1.25rem,env(safe-area-inset-right))] pl-[max(1.25rem,env(safe-area-inset-left))] md:items-center md:justify-center md:p-12 ${panelClassName}`}
        style={brandColor ? ({ "--brand": brandColor } as CSSProperties) : undefined}
      >
        <div className="flex w-full max-w-md flex-col gap-8">
          <AppIdentity summary={summary} />
          <PlanSummaryView summary={summary} />
        </div>
      </section>
      <section className="mt-auto flex flex-col items-center gap-3 pt-6 pr-[max(0.5rem,env(safe-area-inset-right))] pb-[max(1rem,env(safe-area-inset-bottom))] pl-[max(0.5rem,env(safe-area-inset-left))] md:mt-0 md:justify-center md:p-12">
        {/* Desktop centres this column, so reserve the frame's height to stop it jumping when Paddle loads. */}
        <div
          className="w-full max-w-md md:min-h-(--frame-height)"
          style={{ "--frame-height": `${CHECKOUT_FRAME_INITIAL_HEIGHT}px` } as CSSProperties}
        >
          {children}
        </div>
        <p className="text-muted text-xs">Secure checkout by Paddle</p>
      </section>
    </main>
  );
}
