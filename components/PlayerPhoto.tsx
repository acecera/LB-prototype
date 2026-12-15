"use client";

import { useEffect, useState } from "react";
import { Initials } from "./Initials";

const requests = new Map<string, Promise<Record<string, string>>>();

/** One request per event, shared by every photo on the page. Any failure means initials. */
function loadPhotos(event: string): Promise<Record<string, string>> {
  if (!requests.has(event)) {
    requests.set(
      event,
      fetch(`/api/images?event=${event}`)
        .then((res) => (res.ok ? res.json() : {}))
        .catch(() => ({})),
    );
  }
  return requests.get(event)!;
}

/** A player's photo from Kalshi, loaded when shown; their initials until then, or if there is none. */
export function PlayerPhoto({ name, code, color, event, size = 40 }: { name: string; code: string; color: string; event: string; size?: number }) {
  const [src, setSrc] = useState<string | null>(null);

  useEffect(() => {
    let live = true;
    loadPhotos(event).then((photos) => live && setSrc(photos[code] ?? null));
    return () => {
      live = false;
    };
  }, [event, code]);

  if (!src) return <Initials name={name} color={color} size={size} />;
  return (
    <img
      src={src}
      alt={name}
      onError={() => setSrc(null)}
      style={{ width: size, height: size, flexShrink: 0, borderRadius: size / 2, objectFit: "cover", objectPosition: "50% 15%", background: color }}
    />
  );
}
