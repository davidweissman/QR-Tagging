interface WallHeaderProps {
  slug: string;
  locationDesc: string | null;
}

export default function WallHeader({ slug, locationDesc }: WallHeaderProps) {
  return (
    <header className="mb-8">
      <h1 className="font-display text-4xl uppercase tracking-widest text-foreground md:text-5xl">
        {slug.replace(/-/g, " ")}
      </h1>
      {locationDesc && (
        <p className="mt-2 font-mono text-sm text-foreground/60">
          {locationDesc}
        </p>
      )}
    </header>
  );
}
