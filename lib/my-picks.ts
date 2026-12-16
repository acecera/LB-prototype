import type { FeedCard, Pick as PickData, Side } from "./feed";
import { browserStorage, readList, writeList, type Storage } from "./storage";

export const MAX_REASON = 280;
const KEY = "luckbox.myPicks";
const KEPT = 50;

/** The reason is optional; when given, it fits on the card. */
export const canPost = (reason: string) => reason.trim().length <= MAX_REASON;

export function newPick(p: { marketId: string; side: Side; reason: string; price: number; now: number }): PickData {
  return {
    id: `me-${p.now}`,
    marketId: p.marketId,
    side: p.side,
    pickedAt: p.price,
    reason: p.reason.trim(),
    trader: { name: "You", handle: "you", city: "" },
    likes: 0,
  };
}

export const addPick = (list: FeedCard[], card: FeedCard) => [card, ...list].slice(0, KEPT);

/** Your posted picks, newest first. Kept in this browser only until there's a backend. */
export const loadMyPicks = (storage: Storage | undefined = browserStorage()) => readList<FeedCard>(KEY, storage);

export function saveMyPick(card: FeedCard, storage: Storage | undefined = browserStorage()) {
  writeList(KEY, addPick(loadMyPicks(storage), card), storage);
}
