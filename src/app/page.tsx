export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center px-4">
      <h1 className="font-display text-6xl uppercase tracking-[0.3em] text-foreground md:text-8xl">
        Tag
      </h1>
      <p className="mt-4 max-w-md text-center font-mono text-sm text-foreground/50">
        Hyper-local digital graffiti. Scan a QR code at a physical location to
        view and leave your mark.
      </p>
      <div className="mt-8 h-px w-16 bg-neon" />
    </main>
  );
}
