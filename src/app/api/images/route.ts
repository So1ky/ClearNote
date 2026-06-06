import { NextResponse } from "next/server";
import { imageService } from "@/backend/container";
import { requireAuth } from "@/backend/lib/requireAuth";

export async function POST(request: Request) {
  const auth = await requireAuth(request);
  if (auth.error) return auth.error;

  const formData = await request.formData();
  const file = formData.get("file");

  if (!(file instanceof File)) {
    return NextResponse.json({ error: "이미지 파일이 필요합니다." }, { status: 400 });
  }

  const noteId = formData.get("noteId");
  const noteIdStr = typeof noteId === "string" ? noteId : undefined;

  try {
    const buffer = Buffer.from(await file.arrayBuffer());
    const result = await imageService.upload(
      auth.session.userId,
      buffer,
      file.type,
      noteIdStr
    );
    return NextResponse.json(result, { status: 201 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "이미지 업로드에 실패했습니다.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
