import { Suspense } from "react";
import { connection } from "next/server";
import Link from "next/link";

import {
  ClipboardList,
  Wallet,
  ShoppingCart,
  TrendingUp,
  Scale,
  Percent,
  ChevronRight,
  ChevronLeft,
} from "lucide-react";

import { prisma } from "../../lib/prisma";
import { requireRole } from "../../lib/auth";
import { ui } from "../../lib/ui";

import {
  getDayFigures,
  isValidDate,
  riyadhToday,
  addDays,
} from "./data";

import { getTopProducts, getDayShifts } from "./extras";

import ReportForm from "./ReportForm";
import PrintButton from "./PrintButton";

const payLabels: Record<string, string> = {
  CASH: "نقدي",
  HALF_CREDIT: "نصف آجل",
  CREDIT: "آجل",
};

const timeStr = (d: Date) =>
  new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Riyadh",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  }).format(d);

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

  const [f, saved, reports, topProducts, shifts] =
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

      getTopProducts(date),

      getDayShifts(date),
    ]);

  const prevDate = addDays(date, -1);
  const nextDate = addDays(date, 1);
  const hasNext = date < today;

  const fuel = saved?.fuel ?? 0;
  const otherExpenses = saved?.otherExpenses ?? 0;
  const totalExpenses = f.purchases + fuel + otherExpenses;
  const net = f.inputs - totalExpenses;
  const creditPct =
    f.sales > 0 ? (f.creditToday / f.sales) * 100 : 0;

  // تجميع المتبقي من فواتير اليوم حسب العميل
  const creditByCustomer = Array.from(
    f.creditList
      .reduce((map, c) => {
        const key = c.customerId ?? 0;
        const cur = map.get(key) ?? {
          customerId: c.customerId,
          name: c.customerName,
          invoices: 0,
          remaining: 0,
        };
        cur.invoices += 1;
        cur.remaining += c.remaining;
        map.set(key, cur);
        return map;
      }, new Map<number, { customerId: number | null; name: string; invoices: number; remaining: number }>())
      .values()
  ).sort((a, b) => b.remaining - a.remaining);

  return (
    <div className="space-y-5 print:space-y-2 print:[zoom:0.82]">
      {/* ترويسة تظهر في الطباعة فقط */}
      <div className="hidden text-center print:block">
        <h1 className="text-xl font-extrabold">
          التقرير اليومي
        </h1>

        <p className="text-sm">التاريخ: {date}</p>
      </div>

      <section
        className={
          ui.card +
          " flex flex-wrap items-end justify-between gap-3 print:hidden"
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

          <PrintButton fileName={`التقرير اليومي - ${date}`} />
        </form>

        <div className="flex items-center gap-2 text-sm">
          <Link
            href={`/accounting-reports?date=${prevDate}`}
            className="inline-flex items-center gap-1 text-blue-600"
          >
            <ChevronRight className="h-4 w-4" />
            اليوم السابق
          </Link>

          {hasNext ? (
            <Link
              href={`/accounting-reports?date=${nextDate}`}
              className="inline-flex items-center gap-1 text-blue-600"
            >
              اليوم التالي
              <ChevronLeft className="h-4 w-4" />
            </Link>
          ) : (
            <span className="inline-flex items-center gap-1 text-gray-300">
              اليوم التالي
              <ChevronLeft className="h-4 w-4" />
            </span>
          )}
        </div>
      </section>

      <section className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4 print:grid-cols-4 print:gap-2">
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
            className="rounded-xl border bg-white p-4 shadow-sm print:p-2 print:shadow-none print:break-inside-avoid"
          >
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-500">
                {label}
              </span>

              <Icon className="h-5 w-5 text-blue-600" />
            </div>

            <p className="mt-2 text-2xl print:text-lg font-extrabold">
              {money(value)}
            </p>
          </div>
        ))}
      </section>

      <section className="grid grid-cols-1 gap-3 sm:grid-cols-2 print:grid-cols-2 print:gap-2">
        <div className="rounded-xl border bg-white p-4 shadow-sm print:p-2 print:shadow-none print:break-inside-avoid">
          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-500">
              صافي اليوم
            </span>

            <Scale className="h-5 w-5 text-blue-600" />
          </div>

          <p
            dir="ltr"
            className={`mt-2 text-right text-2xl print:text-lg font-extrabold ${
              net < 0 ? "text-red-600" : "text-emerald-700"
            }`}
          >
            {money(net)}
          </p>

          <p className="mt-1 text-xs text-gray-500">
            المدخلات − (المشتريات + البنزين + المصروفات)
            {!saved && " — المصروفات لم تُعتمد بعد"}
          </p>
        </div>

        <div className="rounded-xl border bg-white p-4 shadow-sm print:p-2 print:shadow-none print:break-inside-avoid">
          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-500">
              نسبة الآجل من المبيعات
            </span>

            <Percent className="h-5 w-5 text-blue-600" />
          </div>

          <p className="mt-2 text-2xl print:text-lg font-extrabold">
            {creditPct.toFixed(1)}%
          </p>

          <p className="mt-1 text-xs text-gray-500">
            آجل اليوم {money(f.creditToday)} من مبيعات{" "}
            {money(f.sales)}
          </p>
        </div>
      </section>

      <div className="grid gap-4 lg:grid-cols-2 print:grid-cols-2 print:gap-2">
        <section className={ui.card + " print:p-3 print:break-inside-avoid"}>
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

        {/* فورم الاعتماد: يختفي في الطباعة */}
        <section className={ui.card + " print:hidden"}>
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

        {/* ملخص المصروفات: يظهر في الطباعة فقط */}
        <section className={ui.card + " hidden print:block print:p-3"}>
          <h3 className="mb-2 font-bold">
            المصروفات المعتمدة
          </h3>

          {saved ? (
            <div className="divide-y">
              <Row
                label="البنزين"
                value={money(saved.fuel)}
              />

              <Row
                label="مصروفات أخرى"
                value={money(saved.otherExpenses)}
              />

              {saved.note && (
                <Row
                  label="ملاحظات"
                  value={saved.note}
                />
              )}
            </div>
          ) : (
            <p className="text-sm text-gray-500">
              لم يُعتمد تقرير لهذا اليوم بعد.
            </p>
          )}
        </section>
      </div>

      <div className="grid gap-4 lg:grid-cols-2 print:grid-cols-2 print:gap-2">
        <section className={ui.card + " print:p-3 print:break-inside-avoid"}>
          <h3 className="font-bold">
            المبيعات حسب طريقة الدفع
          </h3>

          {f.byType.length === 0 ? (
            <p className="py-3 text-sm text-gray-500">
              لا توجد فواتير في هذا اليوم.
            </p>
          ) : (
            <div className="divide-y">
              {f.byType.map((t) => (
                <Row
                  key={t.type}
                  label={`${payLabels[t.type] ?? t.type} (${t.count} فاتورة)`}
                  value={money(t.total)}
                />
              ))}
            </div>
          )}
        </section>

        <section className={ui.card + " print:p-3 print:break-inside-avoid"}>
          <h3 className="font-bold">
            متبقي على العملاء من فواتير اليوم
          </h3>

          {creditByCustomer.length === 0 ? (
            <p className="py-3 text-sm text-gray-500">
              لا يوجد متبقي من فواتير هذا اليوم.
            </p>
          ) : (
            <div className="divide-y">
              {creditByCustomer.map((c) => (
                <Row
                  key={c.customerId ?? 0}
                  label={`${c.name} (${c.invoices} فاتورة)`}
                  value={money(c.remaining)}
                />
              ))}
            </div>
          )}
        </section>
      </div>

      <section className={ui.tableCard + " overflow-x-auto"}>
        <h3 className="p-4 pb-2 font-bold">
          أكثر المنتجات مبيعًا
        </h3>

        {topProducts.length === 0 ? (
          <p className="px-4 pb-4 text-sm text-gray-500">
            لا توجد مبيعات في هذا اليوم.
          </p>
        ) : (
          <table className="w-full text-right">
            <thead className="bg-gray-50">
              <tr>
                {["#", "المنتج", "الكمية", "القيمة"].map((x) => (
                  <th key={x} className={ui.th}>
                    {x}
                  </th>
                ))}
              </tr>
            </thead>

            <tbody className="divide-y">
              {topProducts.map((p, i) => (
                <tr key={p.productId}>
                  <td className={ui.td}>{i + 1}</td>
                  <td className={ui.td}>{p.name}</td>
                  <td className={ui.td}>{p.quantity}</td>
                  <td className={ui.td}>{money(p.total)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>

      <section className={ui.tableCard + " overflow-x-auto"}>
        <h3 className="p-4 pb-2 font-bold">
          تفصيل الورديات المقفولة
        </h3>

        {shifts.length === 0 ? (
          <p className="px-4 pb-4 text-sm text-gray-500">
            لا توجد ورديات مقفولة في هذا اليوم.
          </p>
        ) : (
          <table className="w-full text-right">
            <thead className="bg-gray-50">
              <tr>
                {[
                  "الموظف",
                  "من",
                  "إلى",
                  "فواتير",
                  "المبيعات",
                  "المتوقع",
                  "المعدود",
                  "الفرق",
                ].map((x) => (
                  <th key={x} className={ui.th}>
                    {x}
                  </th>
                ))}
              </tr>
            </thead>

            <tbody className="divide-y">
              {shifts.map((s) => (
                <tr key={s.id}>
                  <td className={ui.td}>{s.userName}</td>
                  <td className={ui.td}>{timeStr(s.periodStart)}</td>
                  <td className={ui.td}>{timeStr(s.closedAt)}</td>
                  <td className={ui.td}>{s.invoiceCount}</td>
                  <td className={ui.td}>{money(s.totalSales)}</td>
                  <td className={ui.td}>{money(s.expectedCash)}</td>
                  <td className={ui.td}>
                    {s.countedCash == null ? "—" : money(s.countedCash)}
                  </td>
                  <td
                    className={
                      ui.td +
                      (s.difference && Math.abs(s.difference) > 0.009
                        ? " font-bold text-red-600"
                        : "")
                    }
                  >
                    {s.difference == null ? "—" : money(s.difference)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>

      <section
        className={
          ui.tableCard +
          " overflow-x-auto print:hidden"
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

      {/* خانات التوقيع: تظهر في الطباعة فقط */}
      <section className="hidden grid-cols-2 gap-10 pt-16 print:grid print:pt-6">
        {["المحاسب", "المدير"].map((x) => (
          <div key={x} className="text-center text-sm">
            <p className="mb-10 font-bold print:mb-6">{x}</p>

            <div className="border-t border-gray-400 pt-1 text-xs text-gray-500">
              التوقيع
            </div>
          </div>
        ))}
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
    <div className="flex justify-between gap-3 py-2 text-sm print:py-1">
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
      <header className="flex items-center gap-3 print:hidden">
        <ClipboardList className="h-7 w-7 text-blue-600" />

        <div>
          <h1 className="text-2xl print:text-lg font-extrabold">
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