export default function WallLoading() {
  return (
    <main className="min-h-screen px-4 py-8 md:px-8">
      {/* Header skeleton */}
      <div className="mb-8">
        <div className="h-10 w-64 animate-pulse bg-surface" />
        <div className="mt-2 h-4 w-40 animate-pulse bg-surface" />
      </div>

      {/* Grid skeleton */}
      <div className="columns-2 gap-3 md:columns-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <div
            key={i}
            className="mb-3 break-inside-avoid border border-border"
          >
            <div
              className="w-full animate-pulse bg-surface"
              style={{ height: `${150 + (i % 3) * 80}px` }}
            />
          </div>
        ))}
      </div>
    </main>
  );
}
