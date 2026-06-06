import { NextResponse } from "next/server";
import { noteService } from "@/backend/container";
import { requireAuth } from "@/backend/lib/requireAuth";

export async function POST(request: Request) {
  const auth = await requireAuth(request);
  if (auth.error) return auth.error;

  const body = (await request.json()) as {
    folderId?: string;
    title?: string;
    content?: string;
    tags?: string;
  };

  if (!body.folderId) {
    return NextResponse.json({ error: "folderId required" }, { status: 400 });
  }

  try {
    const note = await noteService.create(
      {
        folderId: body.folderId,
        title: body.title,
        content: body.content,
        tags: body.tags,
      },
      auth.session.userId
    );
    return NextResponse.json(note, { status: 201 });
  } catch {
    return NextResponse.json({ error: "폴더를 찾을 수 없습니다." }, { status: 404 });
  }
}
