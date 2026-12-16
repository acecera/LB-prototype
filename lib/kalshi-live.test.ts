import { describe, expect, it } from "vitest";
import kalshi from "@/data/kalshi.json";
import { kalshiEvent, openKalshiEvents } from "./kalshi-live";

const [speaker, pvsnp] = kalshi.events;

describe("openKalshiEvents", () => {
  it("follows the cursor up to the page limit", async () => {
    const urls: string[] = [];
    const pages = [{ events: [speaker], cursor: "c1" }, { events: [pvsnp], cursor: "c2" }, { events: [speaker], cursor: "" }];
    const events = await openKalshiEvents(async (url) => {
      urls.push(url);
      return pages[urls.length - 1];
    }, 2);
    expect(events.map((e) => e.title)).toEqual([speaker.title, pvsnp.title]);
    expect(urls[0]).toContain("status=open");
    expect(urls[0]).toContain("with_nested_markets=true");
    expect(urls[1]).toContain("cursor=c1");
  });

  it("keeps the pages it got when a later page fails", async () => {
    let calls = 0;
    const events = await openKalshiEvents(async () => {
      if (calls++ === 0) return { events: [speaker], cursor: "c1" };
      throw new Error("down");
    });
    expect(events).toHaveLength(1);
  });

  it("returns nothing when Kalshi can't be reached", async () => {
    expect(await openKalshiEvents(async () => { throw new Error("down"); })).toEqual([]);
  });

  it("skips events with no markets", async () => {
    const events = await openKalshiEvents(async () => ({ events: [{ ...speaker, markets: [] }], cursor: "" }));
    expect(events).toEqual([]);
  });
});

describe("kalshiEvent", () => {
  it("reads one event, with markets nested or alongside", async () => {
    const nested = await kalshiEvent("KXNEXTSPEAKER-31", async () => ({ event: speaker }));
    const alongside = await kalshiEvent("KXNEXTSPEAKER-31", async () => ({ event: { ...speaker, markets: undefined }, markets: speaker.markets }));
    expect(nested?.outcomes).toHaveLength(speaker.markets.length);
    expect(alongside?.outcomes).toHaveLength(speaker.markets.length);
  });

  it("returns null when Kalshi can't be reached", async () => {
    expect(await kalshiEvent("X", async () => { throw new Error("down"); })).toBeNull();
  });
});
