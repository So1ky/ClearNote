import { NextResponse } from "next/server";
import { folderService } from "@/backend/container";

export async function GET() {
  const folders = await folderService.list();
  return NextResponse.json(folders);
}

export async function POST(request: Request) {
  const body = (await request.json()) as { name?: string };
  const folder = await folderService.create(body.name ?? "");
  return NextResponse.json(folder, { status: 201 });
}
