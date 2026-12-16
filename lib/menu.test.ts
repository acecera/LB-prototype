import { describe, expect, it } from "vitest";
import { isMenuPage, MENU, menuItem } from "./menu";

describe("menu", () => {
  it("lists the items in order", () => {
    expect(MENU.map((item) => item.label)).toEqual([
      "Trade settings",
      "App settings",
      "Watchlist",
      "Activity",
      "Account & security",
      "Notification settings",
      "Resources",
      "Get help",
      "Log out",
    ]);
  });

  it("gives each item its own page under /menu", () => {
    const hrefs = MENU.map((item) => item.href);
    expect(new Set(hrefs).size).toBe(MENU.length);
    expect(hrefs.every((href) => /^\/menu\/[a-z-]+$/.test(href))).toBe(true);
    expect(menuItem("watchlist")?.label).toBe("Watchlist");
    expect(menuItem("nope")).toBeUndefined();
  });

  it("knows which pages belong to the menu", () => {
    expect(isMenuPage("/menu")).toBe(true);
    expect(isMenuPage("/menu/watchlist")).toBe(true);
    expect(isMenuPage("/explore")).toBe(false);
    expect(isMenuPage("/menuish")).toBe(false);
  });
});
