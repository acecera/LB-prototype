import type { FeedCard, Pick as PickData, Side } from "./feed";

export const MAX_REASON = 280;
const KEY = "luckbox.myPicks";
const KEPT = 50;

type Storage = Pick<globalThis.Storage, "getItem" | "setItem">;

export const canPost = (reason: string) => reason.trim().length > 0 && reason.trim().length <= MAX_REASON;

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

const browserStorage = (): Storage | undefined => {
  try {
    return globalThis.localStorage;
  } catch {
    return undefined;
  }
};

/** Your posted picks, newest first. Kept in this browser only until there's a backend. */
export function loadMyPicks(storage: Storage | undefined = browserStorage()): FeedCard[] {
  try {
    const saved = JSON.parse(storage?.getItem(KEY) ?? "[]");
    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
}

export function saveMyPick(card: FeedCard, storage: Storage | undefined = browserStorage()) {
  try {
    storage?.setItem(KEY, JSON.stringify(addPick(loadMyPicks(storage), card)));
  } catch {
    // Storage full or blocked: the pick just isn't kept.
  }
}
