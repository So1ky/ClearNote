import { NextResponse } from "next/server";
import { folderService } from "@/backend/container";
import { requireAuth } from "@/backend/lib/requireAuth";

type Params = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, { params }: Params) {
  const auth = await requireAuth(request);
  if (auth.error) return auth.error;

  const { id } = await params;
  const body = (await request.json()) as { name?: string };
  const name = body.name?.trim();
  if (!name) {
    return NextResponse.json({ error: "name required" }, { status: 400 });
  }

  try {
    const folder = await folderService.update(id, name, auth.session.userId);
    return NextResponse.json(folder);
  } catch {
    return NextResponse.json({ error: "폴더를 찾을 수 없습니다." }, { status: 404 });
  }
}

export async function DELETE(_request: Request, { params }: Params) {
  const auth = await requireAuth(_request);
  if (auth.error) return auth.error;

  const { id } = await params;

  try {
    await folderService.delete(id, auth.session.userId);
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "폴더를 찾을 수 없습니다." }, { status: 404 });
  }
}
