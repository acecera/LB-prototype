/** Browser storage for prototype state (your picks, your slip) until there's a backend. */
export type Storage = Pick<globalThis.Storage, "getItem" | "setItem">;

export const browserStorage = (): Storage | undefined => {
  try {
    return globalThis.localStorage;
  } catch {
    return undefined;
  }
};

/** A saved list, or empty when storage is missing, blocked or holds something else. */
export function readList<T>(key: string, storage: Storage | undefined): T[] {
  try {
    const saved = JSON.parse(storage?.getItem(key) ?? "[]");
    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
}

export function writeList<T>(key: string, list: T[], storage: Storage | undefined) {
  try {
    storage?.setItem(key, JSON.stringify(list));
  } catch {
    // Storage full or blocked: the list just isn't kept.
  }
}
