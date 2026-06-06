import { NextResponse } from "next/server";
import { shareService } from "@/backend/container";
import { requireAuth } from "@/backend/lib/requireAuth";

type Params = { params: Promise<{ id: string }> };

export async function GET(_request: Request, { params }: Params) {
  const auth = await requireAuth(_request);
  if (auth.error) return auth.error;

  const { id } = await params;

  try {
    const data = await shareService.listMembers(id, auth.session.userId);
    return NextResponse.json(data);
  } catch (error) {
    const message = error instanceof Error ? error.message : "not found";
    const status = message === "Forbidden" ? 403 : 404;
    return NextResponse.json({ error: message }, { status });
  }
}

export async function POST(request: Request, { params }: Params) {
  const auth = await requireAuth(request);
  if (auth.error) return auth.error;

  const { id } = await params;
  const body = (await request.json()) as { email?: string; role?: "editor" | "viewer" };

  try {
    const result = await shareService.invite(
      id,
      body.email ?? "",
      body.role ?? "editor",
      auth.session.userId
    );
    return NextResponse.json(result, { status: 201 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "초대에 실패했습니다.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
