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
      brandColor: "#5b21b6" as const,
      showNonExpressPaymentMethods: false,
      defaultTheme: "dark" as const,
    };
    expect(resolveCheckoutConfig(config)).toEqual(config);
  });

  it("trims the app name", () => {
    expect(resolveCheckoutConfig({ appName: "  Acme " }).appName).toBe("Acme");
  });

  it("treats empty strings as not set so fallbacks apply", () => {
    const resolved = resolveCheckoutConfig({ appName: "", appIcon: " ", brandColor: "" as never });
    expect(resolved.appName).toBeUndefined();
    expect(resolved.appIcon).toBeUndefined();
    expect(resolved.brandColor).toBeUndefined();
  });

  it.each(["public/app-icon.png", "/public/app-icon.png"])("strips a leading public/ from %s", (appIcon) => {
    expect(resolveCheckoutConfig({ appIcon }).appIcon).toBe("/app-icon.png");
  });

  it("rejects an icon URL on another site", () => {
    expect(() => resolveCheckoutConfig({ appIcon: "https://cdn.example.com/icon.png" })).toThrowError(/public\//);
  });

  it("rejects a brand colour that isn't hex", () => {
    expect(() => resolveCheckoutConfig({ brandColor: "purple" as never })).toThrowError(/hex/);
  });

  it("accepts a hex brand colour", () => {
    expect(resolveCheckoutConfig({ brandColor: "#5b21b6" }).brandColor).toBe("#5b21b6");
  });

  it("serves an icon path from the site root", () => {
    expect(resolveCheckoutConfig({ appIcon: "icon.png" }).appIcon).toBe("/icon.png");
  });
});
