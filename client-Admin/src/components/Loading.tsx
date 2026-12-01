export function Loading({ label = "Loading..." }: { label?: string }) {
  return (
    <div role="status" className="panel mx-auto my-6 w-full max-w-sm">
      <div className="construct" aria-hidden="true" />
      <p className="text-ink-soft p-4 text-center font-mono text-xs">{label}</p>
    </div>
  );
}
