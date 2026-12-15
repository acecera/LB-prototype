export function Soon({ title }: { title: string }) {
  return (
    <div style={{ padding: "56px 16px", display: "flex", flexDirection: "column", gap: 8 }}>
      <h1 style={{ margin: 0, fontSize: 24, fontWeight: 800 }}>{title}</h1>
      <p style={{ margin: 0, color: "var(--text-2)" }}>Coming in the next step of the prototype.</p>
    </div>
  );
}
