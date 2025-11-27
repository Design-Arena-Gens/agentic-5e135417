import { prisma } from "@/lib/prisma";
import { consumeOtp } from "@/lib/otp";
import { NextResponse } from "next/server";
import { z } from "zod";
import { OtpType } from "@/generated/prisma/enums";

const schema = z.object({
  userId: z.string().cuid(),
  type: z.nativeEnum(OtpType),
  code: z.string().length(6),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = schema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
    }

    const { userId, type, code } = parsed.data;

    const valid = await consumeOtp(userId, code, type);
    if (!valid) {
      return NextResponse.json({ error: "Invalid or expired OTP" }, { status: 400 });
    }

    if (type === OtpType.EMAIL) {
      await prisma.user.update({
        where: { id: userId },
        data: { emailVerified: new Date() },
      });
    } else if (type === OtpType.PHONE) {
      await prisma.user.update({
        where: { id: userId },
        data: { phoneVerified: true },
      });
    }

    return NextResponse.json({ message: "OTP verified successfully." });
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { error: "Failed to verify OTP" },
      { status: 500 },
    );
  }
}
