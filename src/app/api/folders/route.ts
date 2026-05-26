import { NextResponse } from "next/server";
import { folderService } from "@/backend/container";
import { requireAuth } from "@/backend/lib/requireAuth";

export async function GET(request: Request) {
  const auth = await requireAuth(request);
  if (auth.error) return auth.error;

  const folders = await folderService.list(auth.session.userId);
  return NextResponse.json(folders);
}

export async function POST(request: Request) {
  const auth = await requireAuth(request);
  if (auth.error) return auth.error;

  const body = (await request.json()) as { name?: string };
  const folder = await folderService.create(body.name ?? "", auth.session.userId);
  return NextResponse.json(folder, { status: 201 });
}
