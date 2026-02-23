import { NextRequest, NextResponse } from "next/server";
import { getSupabaseServiceRole } from "@/lib/supabase/server";
import { signTagSession } from "@/lib/auth/jwt";
import { setTagSessionCookie } from "@/lib/auth/cookies";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ wall_id: string }> }
) {
  const { wall_id } = await params;
  const key = request.nextUrl.searchParams.get("key");

  if (!key) {
    return NextResponse.json({ error: "Missing key" }, { status: 400 });
  }

  const supabase = getSupabaseServiceRole();

  const { data: wall, error } = await supabase
    .from("walls")
    .select("id, slug, secret_salt, is_active")
    .eq("id", wall_id)
    .single();

  if (error || !wall) {
    return NextResponse.json({ error: "Wall not found" }, { status: 404 });
  }

  if (!wall.is_active) {
    return NextResponse.json({ error: "Wall is inactive" }, { status: 403 });
  }

  if (key !== wall.secret_salt) {
    return NextResponse.json({ error: "Invalid key" }, { status: 403 });
  }

  const token = await signTagSession({ wall_id: wall.id, slug: wall.slug });
  await setTagSessionCookie(token);

  const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
  return NextResponse.redirect(`${appUrl}/wall/${wall.slug}`);
}
