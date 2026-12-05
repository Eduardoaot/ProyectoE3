export function Spinner({ label = 'Loading' }: { label?: string }) {
  return (
    <span role="status" className="inline-flex items-center gap-3 text-sm text-muted">
      <span className="h-5 w-5 animate-spin rounded-full border-2 border-line border-t-orange" aria-hidden="true" />
      {label}
    </span>
  );
}

export function PageLoader() {
  return (
    <div className="flex min-h-[50vh] items-center justify-center">
      <Spinner />
    </div>
  );
}

export function ErrorNote({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div role="alert" className="card flex flex-col items-start gap-3 border-danger/40 p-5 text-sm text-[#FF8A8A]">
      <p>{message}</p>
      {onRetry && (
        <button type="button" className="btn-ghost px-4 py-2" onClick={onRetry}>
          Try again
        </button>
      )}
    </div>
  );
}
