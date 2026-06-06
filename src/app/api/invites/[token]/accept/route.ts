import { NextResponse } from "next/server";
import { shareService } from "@/backend/container";
import { requireAuth } from "@/backend/lib/requireAuth";

type Params = { params: Promise<{ token: string }> };

export async function POST(_request: Request, { params }: Params) {
  const auth = await requireAuth(_request);
  if (auth.error) return auth.error;

  const { token } = await params;

  try {
    const result = await shareService.acceptInvite(token, auth.session.userId);
    return NextResponse.json(result);
  } catch (error) {
    const message = error instanceof Error ? error.message : "초대 수락에 실패했습니다.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
