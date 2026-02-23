import { Tag } from "@/types/database";
import TagCard from "./TagCard";

interface MasonryGridProps {
  tags: Tag[];
}

export default function MasonryGrid({ tags }: MasonryGridProps) {
  if (tags.length === 0) {
    return (
      <div className="py-20 text-center">
        <p className="font-display text-2xl uppercase tracking-widest text-foreground/30">
          No tags yet
        </p>
        <p className="mt-2 font-mono text-sm text-foreground/20">
          Be the first to leave your mark
        </p>
      </div>
    );
  }

  return (
    <div className="columns-2 gap-3 md:columns-3">
      {tags.map((tag) => (
        <TagCard key={tag.id} tag={tag} />
      ))}
    </div>
  );
}
