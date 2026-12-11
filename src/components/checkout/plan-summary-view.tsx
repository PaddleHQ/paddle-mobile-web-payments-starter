import type { PlanSummary } from "@/lib/plan-summary";

// Without an app name, the heading above already shows the product name, so don't repeat it.
export function PlanSummaryView({
  summary,
  showProductName,
}: {
  summary: PlanSummary | null;
  showProductName: boolean;
}) {
  if (!summary) {
    return (
      <div className="flex flex-col gap-3" role="status" aria-busy="true" aria-label="Loading your plan">
        <span className="h-5 w-40 animate-pulse rounded bg-current opacity-10" />
        <span className="h-9 w-48 animate-pulse rounded bg-current opacity-10" />
        <span className="h-5 w-64 animate-pulse rounded bg-current opacity-10" />
        <span className="mt-3 h-6 w-full animate-pulse rounded bg-current opacity-10" />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      {(showProductName || summary.moreItems > 0) && (
        <p className="text-base opacity-80">
          {showProductName && `${summary.productName} `}
          {summary.moreItems > 0 && <span className="opacity-70">+{summary.moreItems} more</span>}
        </p>
      )}
      <p className="text-4xl font-semibold tracking-tight">{summary.headline}</p>
      {summary.recurringLine && <p className="text-sm opacity-70">{summary.recurringLine}</p>}
      <div className="mt-3 flex items-baseline justify-between border-t border-current/15 pt-4 text-base">
        <span>Due today</span>
        <span className="font-semibold tabular-nums">{summary.dueToday}</span>
      </div>
    </div>
  );
}
