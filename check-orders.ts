import { prisma } from "./lib/prisma";

async function main() {
  const orders = await prisma.order.findMany({
    select: {
      id: true,
      repId: true,
      invoiceId: true,
      status: true,
    },
  });

  console.log("ORDERS:", orders);

  const invoice = await prisma.invoice.findUnique({
    where: { id: 44 },
    select: {
      id: true,
      userId: true,
      order: {
        select: {
          id: true,
          repId: true,
          invoiceId: true,
        },
      },
    },
  });

  console.log("INVOICE 44:", invoice);
}

main().finally(async () => {
  await prisma.$disconnect();
});