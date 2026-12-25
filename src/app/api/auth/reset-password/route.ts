import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { getAuth } from "@/server/auth";

const resetSchema = z.object({
  token: z.string().min(1),
  password: z.string().min(8).max(128),
});

export async function POST(request: NextRequest) {
  const parsed = resetSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Enter a valid reset request." }, { status: 400 });
  }

  const auth = getAuth() as unknown as {
    api?: {
      resetPassword?: (input: {
        body: { token: string; password: string };
        headers: Headers;
      }) => Promise<unknown>;
    };
  };
  if (!auth.api?.resetPassword) {
    return NextResponse.json({ error: "Password reset is not configured." }, { status: 503 });
  }
  try {
    await auth.api.resetPassword({
      body: { token: parsed.data.token, password: parsed.data.password },
      headers: request.headers,
    });
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: "The reset link is invalid or expired." }, { status: 400 });
  }
}
