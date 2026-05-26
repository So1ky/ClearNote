import { NextResponse } from "next/server";
import { authService } from "@/backend/container";
import { createSessionToken, sessionCookieOptions } from "@/backend/lib/session";

export async function POST(request: Request) {
  const body = (await request.json()) as {
    email?: string;
    password?: string;
  };

  try {
    const user = await authService.login({
      email: body.email ?? "",
      password: body.password ?? "",
    });

    const token = await createSessionToken({
      userId: user.id,
      email: user.email,
      name: user.name,
    });

    const response = NextResponse.json({ user });
    response.cookies.set(sessionCookieOptions(token));
    return response;
  } catch (error) {
    const message = error instanceof Error ? error.message : "로그인에 실패했습니다.";
    return NextResponse.json({ error: message }, { status: 401 });
  }
}
