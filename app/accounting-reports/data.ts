
import { prisma } from "../../lib/prisma";

export const WEEK_START_DAY = 6; // السبت

export function riyadhToday() {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Riyadh",
  }).format(new Date());
}

export function isValidDate(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;

  const d = new Date(`${value}T00:00:00Z`);

  return (
    !Number.isNaN(d.getTime()) &&
    d.toISOString().slice(0, 10) === value
  );
}

export function isValidMonth(value: string) {
  return /^\d{4}-(0[1-9]|1[0-2])$/.test(value);
}

const toStr = (d: Date) =>
  d.toISOString().slice(0, 10);

const fromStr = (s: string) =>
  new Date(`${s}T00:00:00Z`);

export function addDays(s: string, n: number) {
  const d = fromStr(s);
  d.setUTCDate(d.getUTCDate() + n);
  return toStr(d);
}

// الأسبوع يبدأ السبت وينتهي الخميس
export function weekRange(s: string) {
  const d = fromStr(s);

  const diff =
    (d.getUTCDay() - WEEK_START_DAY + 7) % 7;

  const start = addDays(s, -diff);

  return {
    start,
    end: addDays(start, 5),
  };
}

export function monthRange(month: string) {
  const [y, m] = month.split("-").map(Number);

  return {
    start: `${month}-01`,
    end: toStr(new Date(Date.UTC(y, m, 0))),
  };
}

export function shiftMonth(month: string, n: number) {
  const [y, m] = month.split("-").map(Number);

  return toStr(
    new Date(Date.UTC(y, m - 1 + n, 1))
  ).slice(0, 7);
}

export function eachDay(start: string, end: string) {
  const out: string[] = [];

  for (
    let cur = start;
    cur <= end;
    cur = addDays(cur, 1)
  ) {
    out.push(cur);
  }

  return out;
}

const round2 = (n: number) =>
  Math.round(n * 100) / 100;

export type DayFigures = {
  invoiceCount: number;
  sales: number;
  paidToday: number;
  creditToday: number;
  oldCollections: number;
  inputs: number;
  purchases: number;
  outstanding: number;

  byType: {
    type: string;
    count: number;
    total: number;
  }[];

  creditList: {
    invoiceId: number;
    customerId: number | null;
    customerName: string;
    remaining: number;
  }[];

  shiftCount: number;
  shiftDifference: number;
};

export async function getDayFigures(
  date: string
): Promise<DayFigures> {
  const start = new Date(
    `${date}T00:00:00+03:00`
  );

  const end = new Date(
    start.getTime() + 24 * 60 * 60 * 1000
  );

  const range = {
    gte: start,
    lt: end,
  };

  const [
    invoices,
    oldPayments,
    purchases,
    allInvoices,
    shifts,
  ] = await Promise.all([
    prisma.invoice.findMany({
      where: { date: range },
      orderBy: { id: "desc" },
      select: {
        id: true,
        total: true,
        paidAmount: true,
        paymentType: true,
        customer: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    }),

    prisma.payment.aggregate({
      where: {
        createdAt: range,
        invoice: {
          date: { lt: start },
        },
      },
      _sum: {
        amount: true,
      },
    }),

    prisma.purchase.aggregate({
      where: { date: range },
      _sum: {
        total: true,
      },
    }),

    prisma.invoice.aggregate({
      _sum: {
        total: true,
        paidAmount: true,
      },
    }),

    prisma.shiftReport.findMany({
      where: { closedAt: range },
      select: {
        difference: true,
      },
    }),
  ]);

  let sales = 0;
  let paidToday = 0;

  const typeMap = new Map<
    string,
    { count: number; total: number }
  >();

  const creditList: DayFigures["creditList"] = [];

  for (const inv of invoices) {
    sales += inv.total;
    paidToday += inv.paidAmount;

    const t = typeMap.get(inv.paymentType) ?? {
      count: 0,
      total: 0,
    };

    t.count++;
    t.total += inv.total;

    typeMap.set(inv.paymentType, t);

    const remaining =
      inv.total - inv.paidAmount;

    if (remaining > 0.009) {
      creditList.push({
        invoiceId: inv.id,
        customerId: inv.customer?.id ?? null,
        customerName:
          inv.customer?.name ?? "بدون عميل",
        remaining: round2(remaining),
      });
    }
  }

  const oldCollections =
    oldPayments._sum.amount ?? 0;

  const outstanding = Math.max(
    0,
    (allInvoices._sum.total ?? 0) -
      (allInvoices._sum.paidAmount ?? 0)
  );

  return {
    invoiceCount: invoices.length,
    sales: round2(sales),
    paidToday: round2(paidToday),

    creditToday: round2(
      Math.max(0, sales - paidToday)
    ),

    oldCollections: round2(oldCollections),

    inputs: round2(
      paidToday + oldCollections
    ),

    purchases: round2(
      purchases._sum.total ?? 0
    ),

    outstanding: round2(outstanding),

    byType: [
      "CASH",
      "HALF_CREDIT",
      "CREDIT",
    ]
      .filter((type) => typeMap.has(type))
      .map((type) => ({
        type,
        count: typeMap.get(type)!.count,
        total: round2(
          typeMap.get(type)!.total
        ),
      })),

    creditList,

    shiftCount: shifts.length,

    shiftDifference: round2(
      shifts.reduce(
        (sum, s) => sum + (s.difference ?? 0),
        0
      )
    ),
  };
}
