import { Initials } from "./Initials";

const COLORS = ["#E18528", "#9076F3", "#2E7DF7", "#00B9C3", "#FACC15", "#F08A8B"];

/** A sample trader's circle, in a colour fixed by their handle. Your own circle is your photo. */
export function TraderCircle({ name, handle, size = 32 }: { name: string; handle: string; size?: number }) {
  if (handle === "you") {
    return <img src="/avatar.jpg" alt="" style={{ width: size, height: size, borderRadius: size / 2, objectFit: "cover", flexShrink: 0 }} />;
  }
  const color = COLORS[[...handle].reduce((sum, c) => sum + c.charCodeAt(0), 0) % COLORS.length];
  return <Initials name={name} color={color} size={size} />;
}
