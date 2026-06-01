import { NextResponse } from "next/server";
import { createSessionToken, getSessionFromRequest } from "@/backend/lib/session";

export async function GET(request: Request) {
  const session = await getSessionFromRequest(request);
  if (!session) {
    return NextResponse.json({ error: "로그인이 필요합니다." }, { status: 401 });
  }

  const token = await createSessionToken(session);
  return NextResponse.json({ token });
}
