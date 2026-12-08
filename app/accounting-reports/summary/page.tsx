
import { connection } from "next/server";
import Link from "next/link";

import { prisma } from "../../../lib/prisma";
import { requireRole } from "../../../lib/auth";
import { ui } from "../../../lib/ui";

import {
  isValidDate,
  isValidMonth,
  monthRange,
  weekRange,
  eachDay,
  riyadhToday,
} from "../data";

type Report = {
  reportDate: string;
  invoiceCount: number;
  sales: number;
  cashSales: number;
  creditSales: number;
  oldCollections: number;
  inputs: number;
  purchases: number;
  fuel: number;
  otherExpenses: number;
  outstanding: number;
};

const money = (n: number) =>
  new Intl.NumberFormat("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(n);

const sum = (
  rows: Report[],
  key: keyof Report
) =>
  rows.reduce(
    (a, r) => a + Number(r[key] || 0),
    0
  );

export default async function AccountingSummaryPage({
  searchParams,
}: {
  searchParams: Promise<{
    period?: string;
    date?: string;
    month?: string;
  }>;
}) {
  await connection();

  await requireRole(["ADMIN"]);

  const params = await searchParams;

  const period =
    params.period === "month"
      ? "month"
      : "week";

  const today = riyadhToday();

  const selectedDate =
    params.date &&
    isValidDate(params.date) &&
    params.date <= today
      ? params.date
      : today;

  const selectedMonth =
    params.month &&
    isValidMonth(params.month)
      ? params.month
      : today.slice(0, 7);

  const range =
    period === "week"
      ? weekRange(selectedDate)
      : monthRange(selectedMonth);

  const reports =
    (await prisma.accountingReport.findMany({
      where: {
        reportDate: {
          gte: range.start,
          lte: range.end,
        },
      },
      orderBy: {
        reportDate: "asc",
      },
    })) as Report[];

  const days = eachDay(
    range.start,
    range.end
  );

  const reported = new Set(
    reports.map((r) => r.reportDate)
  );

  const missing = days.filter(
    (d) => d <= today && !reported.has(d)
  );

  const totals = {
    sales: sum(reports, "sales"),
    cash: sum(reports, "cashSales"),
    credit: sum(reports, "creditSales"),
    collections: sum(reports, "oldCollections"),
    inputs: sum(reports, "inputs"),
    purchases: sum(reports, "purchases"),
    fuel: sum(reports, "fuel"),
    expenses: sum(reports, "otherExpenses"),
  };

  return (
    <main
      dir="rtl"
      className={`${ui.page} space-y-5`}
    >
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-gray-900">
            التجميع الأسبوعي والشهري
          </h1>

          <p className="mt-1 text-sm text-gray-500">
            يعتمد حصريًا على التقارير اليومية المعتمدة.
          </p>
        </div>

        <Link
          href="/accounting-reports"
          className="text-sm font-semibold text-blue-600 hover:underline"
        >
          العودة للتقرير اليومي
        </Link>
      </header>

      <section
        className={`${ui.card} flex flex-wrap items-end gap-4`}
      >
        <div className="flex gap-2">
          <Link
            className={`rounded-lg px-4 py-2 text-sm font-bold ${
              period === "week"
                ? "bg-blue-600 text-white"
                : "bg-gray-100 text-gray-700"
            }`}
            href={`/accounting-reports/summary?period=week&date=${selectedDate}`}
          >
            أسبوعي
          </Link>

          <Link
            className={`rounded-lg px-4 py-2 text-sm font-bold ${
              period === "month"
                ? "bg-blue-600 text-white"
                : "bg-gray-100 text-gray-700"
            }`}
            href={`/accounting-reports/summary?period=month&month=${selectedMonth}`}
          >
            شهري
          </Link>
        </div>

        {period === "week" ? (
          <form
            className="flex items-end gap-2"
            method="get"
          >
            <input
              type="hidden"
              name="period"
              value="week"
            />

            <label className="text-sm">
              اختر يومًا من الأسبوع

              <input
                type="date"
                name="date"
                max={today}
                defaultValue={selectedDate}
                className={`${ui.input} mt-1`}
              />
            </label>

            <button className={ui.btn}>
              عرض
            </button>
          </form>
        ) : (
          <form
            className="flex items-end gap-2"
            method="get"
          >
            <input
              type="hidden"
              name="period"
              value="month"
            />

            <label className="text-sm">
              الشهر

              <input
                type="month"
                name="month"
                max={today.slice(0, 7)}
                defaultValue={selectedMonth}
                className={`${ui.input} mt-1`}
              />
            </label>

            <button className={ui.btn}>
              عرض
            </button>
          </form>
        )}

        <p className="text-sm font-bold text-gray-700">
          الفترة:

          <span dir="ltr">
            {" "}
            {range.start} — {range.end}
          </span>
        </p>
      </section>

      <section className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {[
          ["إجمالي المبيعات", totals.sales],
          ["المدفوع من فواتير الفترة", totals.cash],
          ["الآجل", totals.credit],
          ["تحصيلات فواتير سابقة", totals.collections],
          ["إجمالي المدخلات", totals.inputs],
          ["المشتريات", totals.purchases],
          ["البنزين", totals.fuel],
          ["المصروفات الأخرى", totals.expenses],
        ].map(([label, value]) => (
          <div
            key={String(label)}
            className="rounded-xl border bg-white p-4 shadow-sm"
          >
            <p className="text-sm text-gray-500">
              {label}
            </p>

            <p className="mt-2 text-xl font-extrabold">
              {money(Number(value))}
            </p>
          </div>
        ))}
      </section>

      <section
        className={`${ui.card} space-y-2`}
      >
        <h2 className="font-bold">
          حالة الاعتماد
        </h2>

        <p className="text-sm">
          تقارير معتمدة:

          <b> {reports.length} </b>

          من{" "}
          {days.filter((d) => d <= today).length}{" "}
          يوم مضى/اليوم ضمن الفترة.
        </p>

        {missing.length > 0 && (
          <p className="text-sm text-amber-700">
            أيام لم يتم اعتماد تقريرها:

            {" "}

            {missing.join("، ")}
          </p>
        )}

        <p className="text-xs text-gray-500">
          الأيام المستقبلية لا تُحسب ضمن الأيام الناقصة.
        </p>
      </section>

      <section
        className={`${ui.tableCard} overflow-x-auto`}
      >
        <table className="w-full min-w-[900px] text-right">
          <thead className="bg-gray-50">
            <tr>
              {[
                "التاريخ",
                "الفواتير",
                "المبيعات",
                "المدفوع",
                "الآجل",
                "المدخلات",
                "المشتريات",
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
              <tr key={r.reportDate}>
                <td className={ui.td}>
                  <Link
                    className="text-blue-600 hover:underline"
                    href={`/accounting-reports?date=${r.reportDate}`}
                  >
                    {r.reportDate}
                  </Link>
                </td>

                <td className={ui.td}>
                  {r.invoiceCount}
                </td>

                <td className={ui.td}>
                  {money(r.sales)}
                </td>

                <td className={ui.td}>
                  {money(r.cashSales)}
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

        {reports.length === 0 && (
          <p className={ui.empty}>
            لا توجد تقارير معتمدة لهذه الفترة.
          </p>
        )}
      </section>
    </main>
  );
}
