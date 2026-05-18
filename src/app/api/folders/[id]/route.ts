import { NextResponse } from "next/server";
import { folderService } from "@/backend/container";

type Params = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, { params }: Params) {
  const { id } = await params;
  const body = (await request.json()) as { name?: string };
  const name = body.name?.trim();
  if (!name) {
    return NextResponse.json({ error: "name required" }, { status: 400 });
  }
  const folder = await folderService.update(id, name);
  return NextResponse.json(folder);
}

export async function DELETE(_request: Request, { params }: Params) {
  const { id } = await params;
  await folderService.delete(id);
  return NextResponse.json({ ok: true });
}
