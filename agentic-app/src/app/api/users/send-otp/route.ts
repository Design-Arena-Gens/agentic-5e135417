import { prisma } from "@/lib/prisma";
import { createOtp } from "@/lib/otp";
import { NextResponse } from "next/server";
import { z } from "zod";
import { OtpType } from "@/generated/prisma/enums";

const schema = z.object({
  userId: z.string().cuid(),
  type: z.nativeEnum(OtpType),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = schema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
    }

    const { userId, type } = parsed.data;

    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    const otp = await createOtp(userId, type);

    if (process.env.NODE_ENV !== "production") {
      console.log(`[OTP resend] type:${type} code:${otp.code}`);
    }

    return NextResponse.json({
      message: "OTP sent successfully.",
      debugOtp: process.env.NODE_ENV !== "production" ? otp.code : undefined,
    });
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { error: "Failed to send OTP" },
      { status: 500 },
    );
  }
}
