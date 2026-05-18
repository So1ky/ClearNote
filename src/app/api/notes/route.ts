import { NextResponse } from "next/server";
import { noteService } from "@/backend/container";

export async function POST(request: Request) {
  const body = (await request.json()) as {
    folderId?: string;
    title?: string;
    content?: string;
    tags?: string;
  };

  if (!body.folderId) {
    return NextResponse.json({ error: "folderId required" }, { status: 400 });
  }

  const note = await noteService.create({
    folderId: body.folderId,
    title: body.title,
    content: body.content,
    tags: body.tags,
  });

  return NextResponse.json(note, { status: 201 });
}
