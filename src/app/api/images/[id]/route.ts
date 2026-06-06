import { NextResponse } from "next/server";
import { imageService } from "@/backend/container";
import { requireAuth } from "@/backend/lib/requireAuth";

type Params = { params: Promise<{ id: string }> };

export async function GET(_request: Request, { params }: Params) {
  const auth = await requireAuth(_request);
  if (auth.error) return auth.error;

  const { id } = await params;
  const file = await imageService.getFile(auth.session.userId, id);

  if (!file) {
    return NextResponse.json({ error: "이미지를 찾을 수 없습니다." }, { status: 404 });
  }

  return new NextResponse(file.data, {
    headers: {
      "Content-Type": file.mimeType,
      "Cache-Control": "private, max-age=31536000, immutable",
    },
  });
}
