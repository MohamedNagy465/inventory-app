
import { Suspense } from "react";
import { connection } from "next/server";
import Link from "next/link";

import {
  ClipboardList,
  Wallet,
  ShoppingCart,
  TrendingUp,
} from "lucide-react";

import { prisma } from "../../lib/prisma";
import { requireRole } from "../../lib/auth";
import { ui } from "../../lib/ui";

import {
  getDayFigures,
  isValidDate,
  riyadhToday,
} from "./data";

import ReportForm from "./ReportForm";

const money = (n: number) =>
  new Intl.NumberFormat("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(n);

async function Content({
  searchParams,
}: {
  searchParams: Promise<{ date?: string }>;
}) {
  await connection();

  await requireRole(["ADMIN"]);

  const p = await searchParams;

  const today = riyadhToday();

  const date =
    p.date &&
    isValidDate(p.date) &&
    p.date <= today
      ? p.date
      : today;

  const [f, saved, reports] =
    await Promise.all([
      getDayFigures(date),

      prisma.accountingReport.findUnique({
        where: {
          reportDate: date,
        },
      }),

      prisma.accountingReport.findMany({
        orderBy: {
          reportDate: "desc",
        },
        take: 30,
      }),
    ]);

  return (
    <div className="space-y-5">
      <section
        className={
          ui.card +
          " flex flex-wrap items-end justify-between gap-3"
        }
      >
        <div>
          <h2 className="font-bold">
            أرقام يوم {date}
          </h2>

          <p className="text-xs text-gray-500">
            الأرقام الآلية من الفواتير والتحصيلات
            والمشتريات. البنزين والمصروفات تدخل يدويًا.
          </p>
        </div>

        <form
          method="get"
          className="flex items-end gap-2"
        >
          <label className="text-sm">
            التاريخ

            <input
              name="date"
              type="date"
              max={today}
              defaultValue={date}
              className={ui.input}
            />
          </label>

          <button className={ui.btn}>
            عرض
          </button>
        </form>
      </section>

      <section className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {[
          {
            label: "المبيعات",
            value: f.sales,
            Icon: TrendingUp,
          },
          {
            label: "المدفوع من فواتير اليوم",
            value: f.paidToday,
            Icon: Wallet,
          },
          {
            label: "المدخلات مع التحصيلات السابقة",
            value: f.inputs,
            Icon: Wallet,
          },
          {
            label: "المشتريات",
            value: f.purchases,
            Icon: ShoppingCart,
          },
        ].map(({ label, value, Icon }) => (
          <div
            key={label}
            className="rounded-xl border bg-white p-4 shadow-sm"
          >
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-500">
                {label}
              </span>

              <Icon className="h-5 w-5 text-blue-600" />
            </div>

            <p className="mt-2 text-2xl font-extrabold">
              {money(value)}
            </p>
          </div>
        ))}
      </section>

      <div className="grid gap-4 lg:grid-cols-2">
        <section className={ui.card}>
          <h3 className="font-bold">
            تفاصيل اليوم
          </h3>

          <div className="divide-y">
            <Row
              label="عدد الفواتير"
              value={String(f.invoiceCount)}
            />

            <Row
              label="المبيعات"
              value={money(f.sales)}
            />

            <Row
              label="المدفوع من فواتير اليوم"
              value={money(f.paidToday)}
            />

            <Row
              label="آجل اليوم"
              value={money(f.creditToday)}
            />

            <Row
              label="تحصيلات فواتير قديمة"
              value={money(f.oldCollections)}
            />

            <Row
              label="إجمالي المدخلات"
              value={money(f.inputs)}
            />

            <Row
              label="المشتريات"
              value={money(f.purchases)}
            />

            <Row
              label="المتبقي على العملاء إجمالاً"
              value={money(f.outstanding)}
            />

            <Row
              label="الورديات المقفولة"
              value={`${f.shiftCount} — فرق ${money(f.shiftDifference)}`}
            />
          </div>
        </section>

        <section className={ui.card}>
          <h3 className="mb-2 font-bold">
            اعتماد اليوم
          </h3>

          <p className="mb-3 text-sm text-gray-500">
            البنزين والمصروفات الأخرى تُدخل يدويًا،
            والتقرير المعتمد هو مصدر تجميع الأسبوع والشهر.
          </p>

          <ReportForm
            date={date}
            defaults={{
              fuel: saved?.fuel ?? 0,
              otherExpenses:
                saved?.otherExpenses ?? 0,
              note: saved?.note ?? "",
            }}
            alreadySaved={!!saved}
          />

          {saved && (
            <p className="mt-3 text-xs text-emerald-700">
              يوجد تقرير معتمد لهذا اليوم ويمكن تحديثه.
            </p>
          )}
        </section>
      </div>

      <section
        className={
          ui.tableCard + " overflow-x-auto"
        }
      >
        <div className="flex justify-between p-4">
          <h2 className="font-bold">
            آخر التقارير المعتمدة
          </h2>

          <Link
            className="text-blue-600"
            href="/accounting-reports/summary"
          >
            عرض التجميع الأسبوعي والشهري
          </Link>
        </div>

        <table className="w-full min-w-[700px] text-right">
          <thead className="bg-gray-50">
            <tr>
              {[
                "التاريخ",
                "مبيعات",
                "آجل",
                "مدخلات",
                "مشتريات",
                "بنزين",
                "مصروفات",
              ].map((x) => (
                <th key={x} className={ui.th}>
                  {x}
                </th>
              ))}
            </tr>
          </thead>

          <tbody className="divide-y">
            {reports.map((r) => (
              <tr key={r.id}>
                <td className={ui.td}>
                  <Link
                    className="text-blue-600"
                    href={`/accounting-reports?date=${r.reportDate}`}
                  >
                    {r.reportDate}
                  </Link>
                </td>

                <td className={ui.td}>
                  {money(r.sales)}
                </td>

                <td className={ui.td}>
                  {money(r.creditSales)}
                </td>

                <td className={ui.td}>
                  {money(r.inputs)}
                </td>

                <td className={ui.td}>
                  {money(r.purchases)}
                </td>

                <td className={ui.td}>
                  {money(r.fuel)}
                </td>

                <td className={ui.td}>
                  {money(r.otherExpenses)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  );
}

function Row({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div className="flex justify-between gap-3 py-2 text-sm">
      <span className="text-gray-600">
        {label}
      </span>

      <b>{value}</b>
    </div>
  );
}

export default function Page({
  searchParams,
}: {
  searchParams: Promise<{ date?: string }>;
}) {
  return (
    <main
      dir="rtl"
      className={`${ui.page} space-y-5`}
    >
      <header className="flex items-center gap-3">
        <ClipboardList className="h-7 w-7 text-blue-600" />

        <div>
          <h1 className="text-2xl font-extrabold">
            التقرير اليومي
          </h1>

          <p className="text-sm text-gray-500">
            متابعة واعتماد أرقام اليوم
          </p>
        </div>
      </header>

      <Suspense
        fallback={
          <div className="h-64 animate-pulse rounded-xl bg-gray-100" />
        }
      >
        <Content searchParams={searchParams} />
      </Suspense>
    </main>
  );
}
