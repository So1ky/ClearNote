import { NextResponse } from "next/server";
import { authService } from "@/backend/container";
import { createSessionToken, sessionCookieOptions } from "@/backend/lib/session";

export async function POST(request: Request) {
  const body = (await request.json()) as {
    email?: string;
    password?: string;
    name?: string;
  };

  try {
    const user = await authService.register({
      email: body.email ?? "",
      password: body.password ?? "",
      name: body.name ?? "",
    });

    const token = await createSessionToken({
      userId: user.id,
      email: user.email,
      name: user.name,
    });

    const response = NextResponse.json({ user }, { status: 201 });
    response.cookies.set(sessionCookieOptions(token));
    return response;
  } catch (error) {
    const message = error instanceof Error ? error.message : "회원가입에 실패했습니다.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
