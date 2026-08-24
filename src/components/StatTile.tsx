export function StatTile({ label, value, sub }: { label: string; value: string; sub?: string }) {
  return (
    <div className="card card-interactive relative overflow-hidden px-5 py-4">
      <div
        className="absolute inset-x-0 top-0 h-0.5"
        style={{ background: "linear-gradient(90deg, var(--series-blue), transparent)" }}
      />
      <div className="text-sm text-[var(--text-secondary)]">{label}</div>
      <div className="mt-1 text-3xl font-semibold tracking-tight text-[var(--text-primary)]">{value}</div>
      {sub ? <div className="mt-1 text-xs text-[var(--text-muted)]">{sub}</div> : null}
    </div>
  );
}
