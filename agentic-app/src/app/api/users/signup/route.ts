import { prisma } from "@/lib/prisma";
import { createOtp } from "@/lib/otp";
import { NextResponse } from "next/server";
import { hash } from "bcryptjs";
import { z } from "zod";
import { OtpType, UserRole } from "@/generated/prisma/enums";

const signupSchema = z.object({
  email: z.string().email(),
  phone: z.string().min(8).max(15),
  password: z.string().min(8),
  name: z.string().min(2),
  role: z.nativeEnum(UserRole).default(UserRole.SELLER),
});

function validatePasswordStrength(password: string) {
  const hasUppercase = /[A-Z]/.test(password);
  const hasLowercase = /[a-z]/.test(password);
  const hasNumber = /[0-9]/.test(password);
  const hasSymbol = /[^A-Za-z0-9]/.test(password);
  return hasUppercase && hasLowercase && hasNumber && hasSymbol;
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const result = signupSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        { error: "Invalid input", details: result.error.flatten() },
        { status: 400 },
      );
    }

    const { email, phone, password, name, role } = result.data;

    if (!validatePasswordStrength(password)) {
      return NextResponse.json(
        {
          error:
            "Password must include uppercase, lowercase, number, and special character.",
        },
        { status: 400 },
      );
    }

    const existing = await prisma.user.findFirst({
      where: {
        OR: [{ email }, { phone }],
      },
    });

    if (existing) {
      return NextResponse.json(
        { error: "Email or phone already registered." },
        { status: 409 },
      );
    }

    const passwordHash = await hash(password, 12);

    const user = await prisma.user.create({
      data: {
        email,
        phone,
        name,
        passwordHash,
        role,
        status: "ACTIVE",
      },
    });

    const emailOtp = await createOtp(user.id, OtpType.EMAIL);
    const phoneOtp = await createOtp(user.id, OtpType.PHONE);

    if (process.env.NODE_ENV !== "production") {
      console.log(
        `[OTP] email:${user.email} code:${emailOtp.code} phone:${user.phone} code:${phoneOtp.code}`,
      );
    }

    return NextResponse.json({
      message: "Account created. Verify OTPs to activate.",
      userId: user.id,
      debugOtps:
        process.env.NODE_ENV !== "production"
          ? { email: emailOtp.code, phone: phoneOtp.code }
          : undefined,
    });
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { error: "Failed to create account." },
      { status: 500 },
    );
  }
}
