export function MySpinner() {
  return (
    <div role="status" className="panel mx-auto my-6 max-w-sm">
      <div className="construct" aria-hidden="true" />
      <p className="text-ink-soft p-4 text-center font-mono text-xs">
        Connecting to the Uncompiled network... please wait.
      </p>
    </div>
  );
}
