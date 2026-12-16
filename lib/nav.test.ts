import { describe, expect, it } from "vitest";
import { isActive, searchHref, TABS } from "./nav";

describe("nav", () => {
  it("has the five tabs in order", () => {
    expect(TABS.map((t) => t.label)).toEqual(["Feed", "Explore", "Live", "Portfolio", "Social"]);
  });

  it("marks Feed active only on the home page", () => {
    expect(isActive("/", "/")).toBe(true);
    expect(isActive("/", "/explore")).toBe(false);
  });

  it("marks a tab active on its nested pages", () => {
    expect(isActive("/explore", "/explore/game")).toBe(true);
    expect(isActive("/live", "/explore")).toBe(false);
  });

  it("sends a search to Explore", () => {
    expect(searchHref(" spurs ")).toBe("/explore?q=spurs");
    expect(searchHref("next speaker")).toBe("/explore?q=next+speaker");
    expect(searchHref("  ")).toBe("/explore");
  });
});
