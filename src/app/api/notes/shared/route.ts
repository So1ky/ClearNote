import { NextResponse } from "next/server";
import { noteService } from "@/backend/container";
import { requireAuth } from "@/backend/lib/requireAuth";

export async function GET(request: Request) {
  const auth = await requireAuth(request);
  if (auth.error) return auth.error;

  const notes = await noteService.listShared(auth.session.userId);
  return NextResponse.json(notes);
}
