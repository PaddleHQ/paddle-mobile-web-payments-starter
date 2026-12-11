import Image from "next/image";
import { checkoutConfig } from "@/lib/config";
import type { PlanSummary } from "@/lib/plan-summary";

export function AppIdentity({ summary }: { summary: PlanSummary | null }) {
  const name = checkoutConfig.appName ?? summary?.productName;
  const productImageUrl = summary?.productImageUrl;

  return (
    <div className="flex items-center gap-3">
      {checkoutConfig.appIcon ? (
        <Image src={checkoutConfig.appIcon} alt="" width={40} height={40} className="size-10 rounded-xl" preload />
      ) : (
        productImageUrl && (
          // Product images can come from any host, which next/image would need configuring for.
          // eslint-disable-next-line @next/next/no-img-element
          <img src={productImageUrl} alt="" width={40} height={40} className="size-10 rounded-xl object-cover" />
        )
      )}
      {name ? (
        <span className="text-base font-semibold">{name}</span>
      ) : (
        <span className="h-5 w-32 animate-pulse rounded bg-current opacity-10" aria-hidden />
      )}
    </div>
  );
}
