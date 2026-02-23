import { NextRequest, NextResponse } from "next/server";
import { getSupabaseServiceRole } from "@/lib/supabase/server";
import { verifyTagSession } from "@/lib/auth/jwt";
import { getTagSessionCookie } from "@/lib/auth/cookies";
import { BUCKET_NAME } from "@/lib/constants";

export async function POST(request: NextRequest) {
  // Double-check JWT after middleware
  const token = await getTagSessionCookie();
  if (!token) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const session = await verifyTagSession(token);
  if (!session) {
    return NextResponse.json({ error: "Invalid session" }, { status: 401 });
  }

  const body = await request.json();
  const filename = body.filename as string;

  if (!filename) {
    return NextResponse.json(
      { error: "Filename is required" },
      { status: 400 }
    );
  }

  // Sanitize filename
  const sanitized = filename.replace(/[^a-zA-Z0-9._-]/g, "_");
  const path = `${session.wall_id}/${Date.now()}-${sanitized}`;

  const supabase = getSupabaseServiceRole();

  const { data, error } = await supabase.storage
    .from(BUCKET_NAME)
    .createSignedUploadUrl(path);

  if (error) {
    return NextResponse.json(
      { error: "Failed to create upload URL" },
      { status: 500 }
    );
  }

  return NextResponse.json({
    signedUrl: data.signedUrl,
    path,
    token: data.token,
  });
}
