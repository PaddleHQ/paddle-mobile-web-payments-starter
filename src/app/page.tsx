import Image from "next/image";
import { checkoutConfig } from "@/lib/config";

export default function Home() {
  const { appName, appIcon } = checkoutConfig;
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-3 px-6 text-center">
      {appIcon && <Image src={appIcon} alt="" width={64} height={64} className="rounded-2xl" priority />}
      <h1 className="text-2xl font-semibold tracking-tight">{appName ?? "Secure checkout"}</h1>
      <p className="text-muted text-sm">Secure checkout by Paddle</p>
    </main>
  );
}
