import { NextResponse } from "next/server";
import { linkPreviewService } from "@/backend/container";
import { requireAuth } from "@/backend/lib/requireAuth";

export async function GET(request: Request) {
  const auth = await requireAuth(request);
  if (auth.error) return auth.error;

  const url = new URL(request.url).searchParams.get("url");
  if (!url?.trim()) {
    return NextResponse.json({ error: "url 파라미터가 필요합니다." }, { status: 400 });
  }

  try {
    const preview = await linkPreviewService.fetchPreview(url);
    return NextResponse.json(preview);
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "링크 미리보기를 가져오지 못했습니다.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
