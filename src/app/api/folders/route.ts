import { NextResponse } from "next/server";
import { createFolder, listFolders } from "@/backend/services/folderService";

export async function GET() {
  const folders = await listFolders();
  return NextResponse.json(folders);
}

export async function POST(request: Request) {
  const body = (await request.json()) as { name?: string };
  const name = body.name?.trim() || "새 폴더";
  const folder = await createFolder(name);
  return NextResponse.json(folder, { status: 201 });
}
