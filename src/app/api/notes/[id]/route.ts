import { NextResponse } from "next/server";
import { noteService } from "@/backend/container";
import { getNoteAccess } from "@/backend/lib/noteAccess";
import { requireAuth } from "@/backend/lib/requireAuth";

type Params = { params: Promise<{ id: string }> };

export async function GET(_request: Request, { params }: Params) {
  const auth = await requireAuth(_request);
  if (auth.error) return auth.error;

  const { id } = await params;
  const note = await noteService.getById(id, auth.session.userId);
  if (!note) {
    return NextResponse.json({ error: "not found" }, { status: 404 });
  }

  const access = await getNoteAccess(id, auth.session.userId);
  return NextResponse.json({ ...note, access });
}

export async function PATCH(request: Request, { params }: Params) {
  const auth = await requireAuth(request);
  if (auth.error) return auth.error;

  const { id } = await params;
  const body = (await request.json()) as {
    title?: string;
    content?: string;
    tags?: string;
    folderId?: string;
  };

  try {
    const note = await noteService.update(id, body, auth.session.userId);
    const access = await getNoteAccess(id, auth.session.userId);
    return NextResponse.json({ ...note, access });
  } catch (error) {
    const message = error instanceof Error ? error.message : "not found";
    const status = message === "Forbidden" ? 403 : 404;
    return NextResponse.json({ error: message }, { status });
  }
}

export async function DELETE(_request: Request, { params }: Params) {
  const auth = await requireAuth(_request);
  if (auth.error) return auth.error;

  const { id } = await params;

  try {
    await noteService.moveToTrash(id, auth.session.userId);
    return NextResponse.json({ ok: true });
  } catch (error) {
    const message = error instanceof Error ? error.message : "not found";
    const status = message === "Forbidden" ? 403 : 404;
    return NextResponse.json({ error: message }, { status });
  }
}
