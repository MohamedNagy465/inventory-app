import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { prisma } from "../../../lib/prisma";
import { requireRole } from "../../../lib/auth";

function Loading() {
  return (
    <div className="overflow-hidden rounded-2xl border bg-white p-10 text-center text-gray-500 shadow-sm">
      جاري تحميل عروض الأسعار...
    </div>
  );
}

async function QuotationsContent() {
  // قراءة الـ session والداتابيز تتم مع الطلب الفعلي فقط
  await connection();

  const session = await requireRole(["REP", "ADMIN"]);

  const quotations = await prisma.quotation.findMany({
    where: session.role === "ADMIN" ? {} : { userId: session.userId },
    include: {
      customer: true,
      user: { select: { name: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  const money = (n: number) =>
    `${n.toLocaleString("ar-SA", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })} ر.س`;

  return (
    <div className="overflow-hidden rounded-2xl border bg-white shadow-sm">
      {quotations.length === 0 ? (
        <div className="p-10 text-center text-gray-500">
          لا توجد عروض أسعار حتى الآن
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-sm">
            <thead className="bg-gray-50 text-gray-600">
              <tr>
                {[
                  "رقم العرض",
                  "العميل",
                  "المندوب",
                  "التاريخ",
                  "الإجمالي",
                  "الحالة",
                  "",
                ].map((h, i) => (
                  <th key={i} className="px-4 py-3 text-right font-medium">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>

            <tbody>
              {quotations.map((q) => (
                <tr key={q.id} className="border-t hover:bg-gray-50">
                  <td className="px-4 py-3 font-medium">{q.quotationNo}</td>

                  <td className="px-4 py-3">
                    {q.customer?.name || "بدون عميل"}
                  </td>

                  <td className="px-4 py-3">{q.user.name}</td>

                  <td className="px-4 py-3">
                    {new Date(q.date).toLocaleDateString("ar-SA")}
                  </td>

                  <td className="px-4 py-3">{money(q.total)}</td>

                  <td className="px-4 py-3">
                    <span className="rounded-full bg-amber-100 px-2 py-1 text-amber-800">
                      {q.status === "DRAFT" ? "مسودة" : q.status}
                    </span>
                  </td>

                  <td className="px-4 py-3">
                    <Link
                      href={`/rep/quotations/${q.id}`}
                      className="text-blue-600 hover:underline"
                    >
                      عرض
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default function QuotationsPage() {
  return (
    <main className="mx-auto max-w-6xl p-4 md:p-6" dir="rtl">
      <header className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">عروض الأسعار</h1>
          <p className="mt-1 text-sm text-gray-500">
            إدارة ومتابعة عروض الأسعار
          </p>
        </div>

        <Link
          href="/rep/quotations/new"
          className="rounded-xl bg-blue-600 px-4 py-2.5 text-white hover:bg-blue-700"
        >
          + عرض سعر جديد
        </Link>
      </header>

      <Suspense fallback={<Loading />}>
        <QuotationsContent />
      </Suspense>
    </main>
  );
}