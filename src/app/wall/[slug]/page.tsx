import { notFound } from "next/navigation";
import { getSupabaseServiceRole } from "@/lib/supabase/server";
import { verifyTagSession } from "@/lib/auth/jwt";
import { getTagSessionCookie } from "@/lib/auth/cookies";
import WallHeader from "@/components/wall/WallHeader";
import MasonryGrid from "@/components/wall/MasonryGrid";
import UploadGate from "@/components/upload/UploadGate";
import type { Wall, Tag } from "@/types/database";

interface WallPageProps {
  params: Promise<{ slug: string }>;
}

export default async function WallPage({ params }: WallPageProps) {
  const { slug } = await params;
  const supabase = getSupabaseServiceRole();

  // Fetch wall (service role to bypass RLS, but only select safe columns)
  const { data: wall } = await supabase
    .from("walls")
    .select("id, slug, location_desc, is_active, created_at")
    .eq("slug", slug)
    .eq("is_active", true)
    .single<Wall>();

  if (!wall) {
    notFound();
  }

  // Fetch approved tags
  const { data: tags } = await supabase
    .from("tags")
    .select("*")
    .eq("wall_id", wall.id)
    .eq("moderation_status", "approved")
    .order("created_at", { ascending: false })
    .returns<Tag[]>();

  // Check if user has a valid session for upload
  let canUpload = false;
  const token = await getTagSessionCookie();
  if (token) {
    const session = await verifyTagSession(token);
    if (session && session.wall_id === wall.id) {
      canUpload = true;
    }
  }

  return (
    <main className="min-h-screen px-4 py-8 md:px-8">
      <WallHeader slug={wall.slug} locationDesc={wall.location_desc} />
      <MasonryGrid tags={tags ?? []} />
      {canUpload && <UploadGate wallId={wall.id} />}
    </main>
  );
}
