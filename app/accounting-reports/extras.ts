import { prisma } from "../../lib/prisma";

const round2 = (n: number) =>
  Math.round(n * 100) / 100;

// نفس نطاق اليوم المستخدم في getDayFigures (بتوقيت الرياض)
function dayRange(date: string) {
  const start = new Date(`${date}T00:00:00+03:00`);

  const end = new Date(
    start.getTime() + 24 * 60 * 60 * 1000
  );

  return { gte: start, lt: end };
}

export type TopProduct = {
  productId: number;
  name: string;
  quantity: number;
  total: number;
};

// أكثر المنتجات مبيعًا في اليوم (بالقيمة)
export async function getTopProducts(
  date: string,
  limit = 10
): Promise<TopProduct[]> {
  const items = await prisma.invoiceItem.findMany({
    where: {
      invoice: { date: dayRange(date) },
    },
    select: {
      productId: true,
      quantity: true,
      unitPrice: true,
      product: {
        select: { name: true },
      },
    },
  });

  const map = new Map<number, TopProduct>();

  for (const it of items) {
    const cur = map.get(it.productId) ?? {
      productId: it.productId,
      name: it.product.name,
      quantity: 0,
      total: 0,
    };

    cur.quantity += it.quantity;
    cur.total += it.quantity * it.unitPrice;

    map.set(it.productId, cur);
  }

  return Array.from(map.values())
    .map((p) => ({ ...p, total: round2(p.total) }))
    .sort((a, b) => b.total - a.total)
    .slice(0, limit);
}

export type DayShift = {
  id: number;
  userName: string;
  periodStart: Date;
  closedAt: Date;
  invoiceCount: number;
  totalSales: number;
  expectedCash: number;
  countedCash: number | null;
  difference: number | null;
};

// الورديات المقفولة في اليوم
export async function getDayShifts(
  date: string
): Promise<DayShift[]> {
  const shifts = await prisma.shiftReport.findMany({
    where: { closedAt: dayRange(date) },
    orderBy: { closedAt: "asc" },
    select: {
      id: true,
      periodStart: true,
      closedAt: true,
      invoiceCount: true,
      totalSales: true,
      expectedCash: true,
      countedCash: true,
      difference: true,
      user: {
        select: { name: true },
      },
    },
  });

  return shifts.map((s) => ({
    id: s.id,
    userName: s.user.name,
    periodStart: s.periodStart,
    closedAt: s.closedAt,
    invoiceCount: s.invoiceCount,
    totalSales: round2(s.totalSales),
    expectedCash: round2(s.expectedCash),
    countedCash:
      s.countedCash == null
        ? null
        : round2(s.countedCash),
    difference:
      s.difference == null
        ? null
        : round2(s.difference),
  }));
}