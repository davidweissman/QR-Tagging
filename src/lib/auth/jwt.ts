import { SignJWT, jwtVerify } from "jose";

const secret = new TextEncoder().encode(process.env.JWT_SECRET);

export interface TagSessionPayload {
  wall_id: string;
  slug: string;
}

export async function signTagSession(
  payload: TagSessionPayload
): Promise<string> {
  return new SignJWT(payload as unknown as Record<string, unknown>)
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("15m")
    .sign(secret);
}

export async function verifyTagSession(
  token: string
): Promise<TagSessionPayload | null> {
  try {
    const { payload } = await jwtVerify(token, secret);
    return payload as unknown as TagSessionPayload;
  } catch {
    return null;
  }
}
