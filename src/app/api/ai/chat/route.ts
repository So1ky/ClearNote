import { NextResponse } from "next/server";
import { aiService } from "@/backend/container";
import { requireAuth } from "@/backend/lib/requireAuth";

export async function POST(request: Request) {
  const auth = await requireAuth(request);
  if (auth.error) return auth.error;

  const body = (await request.json()) as {
    message?: string;
    history?: { role: "user" | "assistant"; content: string }[];
  };

  const message = body.message?.trim();
  if (!message) {
    return NextResponse.json({ error: "message required" }, { status: 400 });
  }

  const result = await aiService.ask(message, body.history ?? []);

  if ("error" in result) {
    return NextResponse.json({ error: result.error }, { status: 503 });
  }

  return NextResponse.json({ reply: result.reply });
}
