import { direction } from "@/lib/game";

/** An arrow for which way a price moved: green up, red down, grey flat, nothing for a new market. */
export function Trend({ last, previous, flip = false, size = 14 }: { last: number; previous: number; flip?: boolean; size?: number }) {
  let dir = direction(last, previous);
  if (flip && dir === "up") dir = "down";
  else if (flip && dir === "down") dir = "up";
  if (!dir) return null;
  const color = dir === "up" ? "var(--yes)" : dir === "down" ? "var(--no)" : "var(--muted)";
  const label = dir === "up" ? "Up since yesterday" : dir === "down" ? "Down since yesterday" : "No change since yesterday";
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" role="img" aria-label={label} style={{ flexShrink: 0 }}>
      {dir === "flat" ? (
        <path d="M5 12h14" stroke={color} strokeWidth="3" strokeLinecap="round" />
      ) : (
        <path d={dir === "up" ? "M12 4l8 12H4z" : "M12 20L4 8h16z"} fill={color} />
      )}
    </svg>
  );
}
