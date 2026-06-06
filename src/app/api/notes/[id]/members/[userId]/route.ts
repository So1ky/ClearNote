import { NextResponse } from "next/server";
import { shareService } from "@/backend/container";
import { requireAuth } from "@/backend/lib/requireAuth";

type Params = { params: Promise<{ id: string; userId: string }> };

export async function DELETE(_request: Request, { params }: Params) {
  const auth = await requireAuth(_request);
  if (auth.error) return auth.error;

  const { id, userId } = await params;

  try {
    await shareService.removeMember(id, userId, auth.session.userId);
    return NextResponse.json({ ok: true });
  } catch (error) {
    const message = error instanceof Error ? error.message : "not found";
    const status = message === "Forbidden" ? 403 : 404;
    return NextResponse.json({ error: message }, { status });
  }
}
