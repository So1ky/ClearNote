import { NextResponse } from "next/server";
import { deleteFolder, updateFolder } from "@/backend/services/folderService";

type Params = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, { params }: Params) {
  const { id } = await params;
  const body = (await request.json()) as { name?: string };
  const name = body.name?.trim();
  if (!name) {
    return NextResponse.json({ error: "name required" }, { status: 400 });
  }
  const folder = await updateFolder(id, name);
  return NextResponse.json(folder);
}

export async function DELETE(_request: Request, { params }: Params) {
  const { id } = await params;
  await deleteFolder(id);
  return NextResponse.json({ ok: true });
}
