import { initials } from "@/lib/format";

/** A player's circle: initials on their colour. Player photos come from the exchange at run time later. */
export function Initials({ name, color, size = 40 }: { name: string; color: string; size?: number }) {
  return (
    <span
      aria-hidden="true"
      style={{
        width: size,
        height: size,
        flexShrink: 0,
        borderRadius: size / 2,
        background: color,
        color: "#000",
        fontWeight: 800,
        fontSize: size * 0.38,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      {initials(name)}
    </span>
  );
}
