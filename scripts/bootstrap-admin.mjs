// Creates the first admin account on an empty database, so a fresh deploy can be logged into.
// The password is typed by the owner into the host's env settings (ADMIN_INITIAL_PASSWORD) — never in git or chat.
// Does nothing once any user exists; remove ADMIN_INITIAL_PASSWORD after the first login.
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const email = process.env.ADMIN_EMAIL;
const password = process.env.ADMIN_INITIAL_PASSWORD;
const prisma = new PrismaClient();

try {
  if ((await prisma.user.count()) > 0) {
    console.log("[bootstrap-admin] users exist, skipping");
  } else if (!email || !password) {
    console.warn("[bootstrap-admin] no users yet: set ADMIN_EMAIL and ADMIN_INITIAL_PASSWORD to create the first admin");
  } else if (password.length < 12) {
    console.error("[bootstrap-admin] ADMIN_INITIAL_PASSWORD must be at least 12 characters; admin not created");
  } else {
    await prisma.user.create({
      data: { email, name: "Adam", role: "admin", passwordHash: await bcrypt.hash(password, 12) },
    });
    console.log(`[bootstrap-admin] created admin ${email}`);
  }
} finally {
  await prisma.$disconnect();
}
