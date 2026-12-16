import { describe, expect, it } from "vitest";
import { catalog } from "./catalog";
import { cardFrom } from "./feed";
import { addPick, canPost, loadMyPicks, MAX_REASON, newPick, saveMyPick } from "./my-picks";

const { event, outcome } = catalog.get("KALSHI:KXNEXTSPEAKER-31-HJEF")!;

const memoryStorage = () => {
  const data = new Map<string, string>();
  return {
    getItem: (key: string) => data.get(key) ?? null,
    setItem: (key: string, value: string) => void data.set(key, value),
  };
};

describe("canPost", () => {
  it("takes an optional reason of up to 280 characters", () => {
    expect(canPost("")).toBe(true);
    expect(canPost("   ")).toBe(true);
    expect(canPost("He has the votes.")).toBe(true);
    expect(canPost("x".repeat(MAX_REASON))).toBe(true);
    expect(canPost("x".repeat(MAX_REASON + 1))).toBe(false);
  });
});

describe("newPick", () => {
  it("records the side, its price now and the trimmed reason, as you", () => {
    const pick = newPick({ marketId: outcome.id, side: "NO", reason: "  Too early to call.  ", price: 0.04, now: 1000 });
    expect(pick).toMatchObject({ id: "me-1000", marketId: outcome.id, side: "NO", pickedAt: 0.04, reason: "Too early to call.", likes: 0 });
    expect(pick.trader.name).toBe("You");
  });
});

describe("my picks", () => {
  const card = (id: string) => cardFrom(newPick({ marketId: outcome.id, side: "YES", reason: id, price: 0.5, now: Number(id) }), event, outcome);

  it("puts the newest first and keeps the last 50", () => {
    let list = [card("1")];
    for (let i = 2; i <= 60; i++) list = addPick(list, card(String(i)));
    expect(list).toHaveLength(50);
    expect(list[0].pick.reason).toBe("60");
  });

  it("are saved in the browser and read back", () => {
    const storage = memoryStorage();
    saveMyPick(card("1"), storage);
    saveMyPick(card("2"), storage);
    expect(loadMyPicks(storage).map((c) => c.pick.reason)).toEqual(["2", "1"]);
  });

  it("read as none when storage is missing or broken", () => {
    expect(loadMyPicks(undefined)).toEqual([]);
    const broken = memoryStorage();
    broken.setItem("luckbox.myPicks", "not json");
    expect(loadMyPicks(broken)).toEqual([]);
  });
});
