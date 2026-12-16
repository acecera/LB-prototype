import { describe, expect, it } from "vitest";
import { browseEvents, eventFromSlug, eventSlug } from "./browse";
import { events } from "./catalog";

describe("browseEvents", () => {
  const list = browseEvents();

  it("leaves tonight's game out: it has its own card", () => {
    expect(list.some((e) => e.id.includes("SASCLE"))).toBe(false);
  });

  it("joins Polymarket US markets that share a question into one event", () => {
    const mls = list.find((e) => e.title === "Major League Soccer Champion");
    expect(mls?.outcomes.map((o) => o.name)).toEqual(["Vancouver Whitecaps FC", "New England Revolution"]);
  });

  it("works on any list, such as live Kalshi events", () => {
    const speaker = events.find((e) => e.title === "Who will be the next Speaker of the House?")!;
    expect(browseEvents([speaker]).map((e) => e.title)).toEqual([speaker.title]);
  });

  it("orders each event's outcomes by chance", () => {
    const speaker = list.find((e) => e.title === "Who will be the next Speaker of the House?");
    expect(speaker?.outcomes[0].name).toBe("Hakeem Jeffries");
  });
});

describe("eventSlug", () => {
  it("round-trips an event id through a URL-safe slug", () => {
    const slug = eventSlug("KALSHI:KXNEXTSPEAKER-31");
    expect(slug).toMatch(/^[A-Za-z0-9._-]+$/);
    expect(eventFromSlug(slug)?.title).toBe("Who will be the next Speaker of the House?");
  });
});
