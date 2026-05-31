import { NextResponse } from "next/server";
import { noteService } from "@/backend/container";
import { requireAuth } from "@/backend/lib/requireAuth";

type Params = { params: Promise<{ id: string }> };

export async function POST(_request: Request, { params }: Params) {
  const auth = await requireAuth(_request);
  if (auth.error) return auth.error;

  const { id } = await params;

  try {
    const note = await noteService.restore(id, auth.session.userId);
    return NextResponse.json(note);
  } catch {
    return NextResponse.json({ error: "휴지통에서 노트를 찾을 수 없습니다." }, { status: 404 });
  }
}

export async function DELETE(_request: Request, { params }: Params) {
  const auth = await requireAuth(_request);
  if (auth.error) return auth.error;

  const { id } = await params;

  try {
    await noteService.permanentDelete(id, auth.session.userId);
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "휴지통에서 노트를 찾을 수 없습니다." }, { status: 404 });
  }
}
