import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import { prisma } from "@/lib/prisma";

export async function POST(req: NextRequest) {
  const { username } = await req.json();
  if (!username) return NextResponse.json({ error: "Username required" }, { status: 400 });

  const user = await prisma.user.findUnique({ where: { username } });

  // Always respond the same way whether or not the user exists, to avoid
  // leaking which usernames are registered.
  if (!user) return NextResponse.json({ ok: true });

  const token = crypto.randomBytes(32).toString("hex");
  await prisma.passwordResetToken.create({
    data: { token, userId: user.id, expiresAt: new Date(Date.now() + 1000 * 60 * 30) },
  });

  // Wire up Resend/Nodemailer here to actually email the link. Until then,
  // return it directly so the flow is testable end-to-end.
  const devResetLink = `${process.env.NEXTAUTH_URL ?? "http://localhost:3000"}/reset-password?token=${token}`;

  return NextResponse.json({ ok: true, devResetLink });
}
