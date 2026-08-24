import { NextRequest, NextResponse } from "next/server";
import { createSessionToken, verifyPassword, SESSION_COOKIE, SESSION_MAX_AGE_SECONDS } from "@/lib/auth";

const attempts = new Map<string, { count: number; blockedUntil: number }>();
const MAX_ATTEMPTS = 5;
const BLOCK_MS = 60_000;

function clientKey(req: NextRequest): string {
  return req.headers.get("x-forwarded-for") ?? "local";
}

export async function POST(req: NextRequest) {
  const key = clientKey(req);
  const state = attempts.get(key) ?? { count: 0, blockedUntil: 0 };

  if (Date.now() < state.blockedUntil) {
    return NextResponse.json({ error: "試行回数が多すぎます。しばらく待ってから再試行してください。" }, { status: 429 });
  }

  const body = (await req.json().catch(() => null)) as { password?: string } | null;
  if (!body?.password || !verifyPassword(body.password)) {
    state.count += 1;
    if (state.count >= MAX_ATTEMPTS) {
      state.blockedUntil = Date.now() + BLOCK_MS;
      state.count = 0;
    }
    attempts.set(key, state);
    return NextResponse.json({ error: "パスワードが正しくありません。" }, { status: 401 });
  }

  attempts.delete(key);

  const res = NextResponse.json({ ok: true });
  res.cookies.set(SESSION_COOKIE, createSessionToken(), {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_MAX_AGE_SECONDS,
  });
  return res;
}
