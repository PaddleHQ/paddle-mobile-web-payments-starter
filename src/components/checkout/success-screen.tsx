import Image from "next/image";
import type { CSSProperties } from "react";
import { textToneOn } from "@/lib/brand-color";
import { checkoutConfig } from "@/lib/config";

const { appIcon, brandColor } = checkoutConfig;
const buttonClassName = brandColor
  ? `bg-(--brand) ${textToneOn(brandColor) === "light" ? "text-white" : "text-zinc-900"}`
  : "bg-zinc-900 text-white dark:bg-white dark:text-zinc-900";

export type SuccessScreenProps =
  { state: "loading" } | { state: "confirmed" | "unconfirmed"; appName: string; returnUrl: string };

export function SuccessScreen(props: SuccessScreenProps) {
  return (
    <main className="flex min-h-dvh flex-col md:items-center md:justify-center md:gap-10">
      <section className="flex flex-1 flex-col items-center justify-center gap-4 pt-8 pr-[max(1.25rem,env(safe-area-inset-right))] pl-[max(1.25rem,env(safe-area-inset-left))] text-center md:flex-none">
        <Heading {...props} />
      </section>
      <section className="flex w-full flex-col items-center gap-3 pt-6 pr-[max(1.25rem,env(safe-area-inset-right))] pb-[max(1rem,env(safe-area-inset-bottom))] pl-[max(1.25rem,env(safe-area-inset-left))]">
        <div className="w-full max-w-md">
          {props.state === "loading" ? (
            <div className="h-14 animate-pulse rounded-2xl bg-current opacity-10" aria-hidden />
          ) : (
            <a
              href={props.returnUrl}
              className={`flex h-14 w-full items-center justify-center gap-2.5 rounded-2xl px-6 text-base font-semibold ${buttonClassName}`}
              style={brandColor ? ({ "--brand": brandColor } as CSSProperties) : undefined}
            >
              {appIcon && <Image src={appIcon} alt="" width={28} height={28} className="size-7 rounded-lg" />}
              Open {props.appName}
            </a>
          )}
        </div>
        <p className="text-muted text-xs">Secure checkout by Paddle</p>
      </section>
    </main>
  );
}

function Heading(props: SuccessScreenProps) {
  if (props.state === "loading") {
    return <span className="h-8 w-48 animate-pulse rounded bg-current opacity-10" aria-hidden />;
  }
  if (props.state === "unconfirmed") {
    return <h1 className="text-2xl font-semibold tracking-tight">Go back to {props.appName}</h1>;
  }
  return (
    <>
      <CheckIcon />
      <h1 className="text-2xl font-semibold tracking-tight">You&apos;re all set</h1>
      <p className="text-muted max-w-xs text-base">Your payment went through. Open {props.appName} to get started.</p>
    </>
  );
}

function CheckIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-12 text-emerald-600 dark:text-emerald-400" fill="none" aria-hidden>
      <circle cx="12" cy="12" r="11" fill="currentColor" opacity="0.15" />
      <path
        d="m7.5 12.5 3 3 6-6.5"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
