import { NextResponse } from "next/server";
import { noteService } from "@/backend/container";

type Params = { params: Promise<{ id: string }> };

export async function GET(_request: Request, { params }: Params) {
  const { id } = await params;
  const note = await noteService.getById(id);
  if (!note) {
    return NextResponse.json({ error: "not found" }, { status: 404 });
  }
  return NextResponse.json(note);
}

export async function PATCH(request: Request, { params }: Params) {
  const { id } = await params;
  const body = (await request.json()) as {
    title?: string;
    content?: string;
    tags?: string;
    folderId?: string;
  };

  const note = await noteService.update(id, body);
  return NextResponse.json(note);
}

export async function DELETE(_request: Request, { params }: Params) {
  const { id } = await params;
  await noteService.delete(id);
  return NextResponse.json({ ok: true });
}
