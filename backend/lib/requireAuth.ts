import { NextResponse } from "next/server";
import { getSessionFromRequest, type SessionPayload } from "@/backend/lib/session";

type AuthResult =
  | { session: SessionPayload; error?: undefined }
  | { session?: undefined; error: NextResponse };

export async function requireAuth(request: Request): Promise<AuthResult> {
  const session = await getSessionFromRequest(request);
  if (!session) {
    return {
      error: NextResponse.json({ error: "로그인이 필요합니다." }, { status: 401 }),
    };
  }
  return { session };
}
