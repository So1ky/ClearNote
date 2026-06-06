import { NextResponse } from "next/server";
import { authService } from "@/backend/container";
import { requireAuth } from "@/backend/lib/requireAuth";

export async function GET(request: Request) {
  const auth = await requireAuth(request);
  if (auth.error) return auth.error;

  const user = await authService.getUserById(auth.session.userId);
  if (!user) {
    return NextResponse.json({ error: "사용자를 찾을 수 없습니다." }, { status: 404 });
  }

  return NextResponse.json({ user });
}
