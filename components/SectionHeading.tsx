export function SectionHeading({ title, hint }: { title: string; hint?: string }) {
  return (
    <div style={{ marginBottom: 12 }}>
      <h2>{title}</h2>
      {hint ? <p style={{ margin: 0 }}>{hint}</p> : null}
    </div>
  );
}
