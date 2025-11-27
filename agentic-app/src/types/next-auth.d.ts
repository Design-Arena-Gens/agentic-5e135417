declare module "next-auth" {
  interface User {
    id: string;
    email?: string | null;
    name?: string | null;
    role: import("@/generated/prisma/enums").UserRole;
    status: import("@/generated/prisma/enums").UserStatus;
    phoneVerified?: boolean;
  }

  interface Session {
    user: {
      id: string;
      email?: string | null;
      name?: string | null;
      role: import("@/generated/prisma/enums").UserRole;
      status: import("@/generated/prisma/enums").UserStatus;
      phoneVerified?: boolean;
    };
    expires: string;
  }
}
