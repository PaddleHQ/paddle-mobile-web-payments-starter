import { describe, expect, it } from "vitest";
import { textToneOn } from "./brand-color";

describe("textToneOn", () => {
  it.each(["#5b21b6", "#000"])("uses light text on dark %s", (hex) => {
    expect(textToneOn(hex)).toBe("light");
  });

  it.each(["#fde68a", "#ffffff", "#FFF"])("uses dark text on light %s", (hex) => {
    expect(textToneOn(hex)).toBe("dark");
  });
});
