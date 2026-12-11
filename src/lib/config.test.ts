import { describe, expect, it } from "vitest";
import { resolveCheckoutConfig } from "./config";

describe("resolveCheckoutConfig", () => {
  it("applies defaults when nothing is set", () => {
    expect(resolveCheckoutConfig({})).toEqual({
      appName: undefined,
      appIcon: undefined,
      brandColor: undefined,
      showNonExpressPaymentMethods: true,
      defaultTheme: "light",
    });
  });

  it("keeps values the seller sets", () => {
    const config = {
      appName: "Acme",
      appIcon: "/icon.png",
      brandColor: "#5b21b6",
      showNonExpressPaymentMethods: false,
      defaultTheme: "dark" as const,
    };
    expect(resolveCheckoutConfig(config)).toEqual(config);
  });

  it("trims the app name", () => {
    expect(resolveCheckoutConfig({ appName: "  Acme " }).appName).toBe("Acme");
  });

  it("treats empty strings as not set so fallbacks apply", () => {
    const resolved = resolveCheckoutConfig({ appName: "", appIcon: " ", brandColor: "" });
    expect(resolved.appName).toBeUndefined();
    expect(resolved.appIcon).toBeUndefined();
    expect(resolved.brandColor).toBeUndefined();
  });

  it("serves an icon path from the site root", () => {
    expect(resolveCheckoutConfig({ appIcon: "icon.png" }).appIcon).toBe("/icon.png");
  });
});
