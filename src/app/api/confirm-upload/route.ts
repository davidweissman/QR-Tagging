import { NextRequest, NextResponse } from "next/server";
import { getSupabaseServiceRole } from "@/lib/supabase/server";
import { verifyTagSession } from "@/lib/auth/jwt";
import { getTagSessionCookie } from "@/lib/auth/cookies";
import { BUCKET_NAME } from "@/lib/constants";

export async function POST(request: NextRequest) {
  const token = await getTagSessionCookie();
  if (!token) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const session = await verifyTagSession(token);
  if (!session) {
    return NextResponse.json({ error: "Invalid session" }, { status: 401 });
  }

  const body = await request.json();
  const path = body.path as string;

  if (!path || !path.startsWith(session.wall_id)) {
    return NextResponse.json({ error: "Invalid path" }, { status: 400 });
  }

  const supabase = getSupabaseServiceRole();
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
  const imageUrl = `${supabaseUrl}/storage/v1/object/public/${BUCKET_NAME}/${path}`;

  const { error } = await supabase.from("tags").insert({
    wall_id: session.wall_id,
    image_url: imageUrl,
    moderation_status: "pending",
  });

  if (error) {
    return NextResponse.json(
      { error: "Failed to save tag" },
      { status: 500 }
    );
  }

  return NextResponse.json({ success: true });
}
