import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { getAuth } from "@/server/auth";

const requestSchema = z.object({
  email: z.email(),
  redirectTo: z.string().optional(),
});

export async function POST(request: NextRequest) {
  const parsed = requestSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Enter a valid email address." }, { status: 400 });
  }

  const auth = getAuth() as unknown as {
    api?: {
      forgetPassword?: (input: {
        body: { email: string; redirectTo?: string };
        headers: Headers;
      }) => Promise<unknown>;
    };
  };

  if (!auth.api?.forgetPassword) {
    return NextResponse.json({
      error: "Password reset is not configured.",
    }, { status: 503 });
  }

  try {
    await auth.api.forgetPassword({
      body: {
        email: parsed.data.email,
        redirectTo: parsed.data.redirectTo,
      },
      headers: request.headers,
    });
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ success: true });
  }
}
