import bcrypt from "bcryptjs";
import { prisma } from "../lib/prisma";

const NAME = "المدير";
const EMAIL = "admin@example.com"; // غيّره
const PASSWORD = "ChangeMe12345";  // غيّره (8 حروف على الأقل)

async function main() {
  const email = EMAIL.trim().toLowerCase();

  const exists = await prisma.user.findUnique({ where: { email } });
  if (exists) {
    console.log("الحساب موجود بالفعل");
    return;
  }

  await prisma.user.create({
    data: {
      name: NAME,
      email,
      password: await bcrypt.hash(PASSWORD, 10),
      role: "ADMIN",
    },
  });

  console.log("تم إنشاء حساب المدير:", email);
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());import bcrypt from "bcryptjs";
import { prisma } from "../lib/prisma";

const NAME = "المدير";
const EMAIL = "admin@example.com"; // غيّره
const PASSWORD = "ChangeMe12345";  // غيّره (8 حروف على الأقل)

async function main() {
  const email = EMAIL.trim().toLowerCase();

  const exists = await prisma.user.findUnique({ where: { email } });
  if (exists) {
    console.log("الحساب موجود بالفعل");
    return;
  }

  await prisma.user.create({
    data: {
      name: NAME,
      email,
      password: await bcrypt.hash(PASSWORD, 10),
      role: "ADMIN",
    },
  });

  console.log("تم إنشاء حساب المدير:", email);
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());import bcrypt from "bcryptjs";
import { prisma } from "../lib/prisma";

const NAME = "المدير";
const EMAIL = "admin@example.com"; // غيّره
const PASSWORD = "ChangeMe12345";  // غيّره (8 حروف على الأقل)

async function main() {
  const email = EMAIL.trim().toLowerCase();

  const exists = await prisma.user.findUnique({ where: { email } });
  if (exists) {
    console.log("الحساب موجود بالفعل");
    return;
  }

  await prisma.user.create({
    data: {
      name: NAME,
      email,
      password: await bcrypt.hash(PASSWORD, 10),
      role: "ADMIN",
    },
  });

  console.log("تم إنشاء حساب المدير:", email);
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());import bcrypt from "bcryptjs";
import { prisma } from "../lib/prisma";

const NAME = "المدير";
const EMAIL = "admin@example.com"; // غيّره
const PASSWORD = "ChangeMe12345";  // غيّره (8 حروف على الأقل)

async function main() {
  const email = EMAIL.trim().toLowerCase();

  const exists = await prisma.user.findUnique({ where: { email } });
  if (exists) {
    console.log("الحساب موجود بالفعل");
    return;
  }

  await prisma.user.create({
    data: {
      name: NAME,
      email,
      password: await bcrypt.hash(PASSWORD, 10),
      role: "ADMIN",
    },
  });

  console.log("تم إنشاء حساب المدير:", email);
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());import bcrypt from "bcryptjs";
import { prisma } from "../lib/prisma";

const NAME = "المدير";
const EMAIL = "admin@example.com"; // غيّره
const PASSWORD = "ChangeMe12345";  // غيّره (8 حروف على الأقل)

async function main() {
  const email = EMAIL.trim().toLowerCase();

  const exists = await prisma.user.findUnique({ where: { email } });
  if (exists) {
    console.log("الحساب موجود بالفعل");
    return;
  }

  await prisma.user.create({
    data: {
      name: NAME,
      email,
      password: await bcrypt.hash(PASSWORD, 10),
      role: "ADMIN",
    },
  });

  console.log("تم إنشاء حساب المدير:", email);
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());