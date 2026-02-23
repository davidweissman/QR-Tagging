import Image from "next/image";
import { Tag } from "@/types/database";

interface TagCardProps {
  tag: Tag;
}

export default function TagCard({ tag }: TagCardProps) {
  return (
    <div className="mb-3 break-inside-avoid border border-border">
      <Image
        src={tag.image_url}
        alt="Tag"
        width={400}
        height={400}
        className="block w-full"
        loading="lazy"
        sizes="(max-width: 768px) 50vw, 33vw"
      />
      <div className="px-2 py-1">
        <time className="font-mono text-[10px] text-foreground/40">
          {new Date(tag.created_at).toLocaleDateString()}
        </time>
      </div>
    </div>
  );
}
