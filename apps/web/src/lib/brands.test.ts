import { describe, expect, it } from "vitest";
import { brandList, keepLive } from "@/lib/brands";

describe("keepLive", () => {
  it("keeps every brand when nothing is switched off", () => {
    expect(keepLive(brandList, {})).toEqual(brandList);
  });
  it("drops only the brands switched off, in registry order", () => {
    const live = keepLive(brandList, { nightjar: false, volt: true });
    expect(live.map((b) => b.slug)).toEqual(
      brandList.map((b) => b.slug).filter((slug) => slug !== "nightjar"),
    );
  });
  it("can switch every brand off", () => {
    const off = Object.fromEntries(brandList.map((b) => [b.slug, false]));
    expect(keepLive(brandList, off)).toEqual([]);
  });
});
