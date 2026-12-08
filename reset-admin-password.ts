
import bcrypt from "bcryptjs";
import { prisma } from "./lib/prisma";

async function main() {
  const email = "admin@example.com";
  const newPassword = "Admin@123456";

  const hashedPassword = await bcrypt.hash(newPassword, 10);

  const user = await prisma.user.update({
    where: { email },
    data: {
      password: hashedPassword,
      role: "ADMIN",
    },
  });

  console.log("تم تحديث حساب المدير بنجاح");
  console.log("Email:", user.email);
  console.log("Role:", user.role);
}

main()
  .catch((error) => {
    console.error("ERROR:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
