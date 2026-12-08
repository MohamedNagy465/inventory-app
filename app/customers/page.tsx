import { Suspense } from "react";
import { connection } from "next/server";
import Link from "next/link";
import {
  Users,
  Phone,
  FileText,
  UserPlus,
  Trash2,
  Contact,
  Store,
  Receipt,
} from "lucide-react";

import { revalidatePath } from "next/cache";
import { prisma } from "../../lib/prisma";
import { getSession } from "../../lib/auth";
import { ui } from "../../lib/ui";
import AddCustomerForm from "./AddCustomerForm";

async function deleteCustomer(formData: FormData) {
  "use server";

  const session = await getSession();
  if (session?.role !== "ADMIN") return;

  const id = Number(formData.get("id"));
  if (!Number.isInteger(id) || id <= 0) return;

  // لا نحذف عميل له فواتير أو تحصيلات أو طلبات أو عروض أسعار
  const customer = await prisma.customer.findUnique({
    where: { id },
    select: {
      _count: {
        select: {
          invoices: true,
          payments: true,
          orders: true,
          quotations: true,
        },
      },
    },
  });

  if (!customer) return;

  const { invoices, payments, orders, quotations } = customer._count;
  if (invoices + payments + orders + quotations > 0) return;

  try {
    await prisma.customer.delete({ where: { id } });
  } catch (error) {
    console.error("deleteCustomer failed:", error);
    return;
  }

  revalidatePath("/customers");
}

async function CustomersTable() {
  await connection();

  const session = await getSession();
  const isAdmin = session?.role === "ADMIN";

  // لو عايز المندوب يشوف عملاءه بس (بعد إضافة createdById في الـ schema):
  // where: isAdmin ? {} : { createdById: session?.userId },
  const customers = await prisma.customer.findMany({
    orderBy: { id: "desc" },
    include: {
      _count: { select: { invoices: true } },
    },
  });

  return (
    <section className="w-full min-w-0 space-y-3">
      {/* Customers count */}
      <div className="flex items-center justify-between gap-2 px-1">
        <h2 className="font-bold text-gray-800">سجل العملاء</h2>

        <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
          {customers.length.toLocaleString("en-US")} عميل
        </span>
      </div>

      {customers.length === 0 ? (
        <div
          className={`${ui.card} flex flex-col items-center px-4 py-10 text-center sm:py-14`}
        >
          <span className="mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-blue-50">
            <Users className="h-7 w-7 text-blue-600" />
          </span>

          <h3 className="font-bold text-gray-800">لا يوجد عملاء حتى الآن</h3>

          <p className="mt-2 text-sm leading-6 text-gray-500">
            أضف أول عميل من النموذج الموجود بالأعلى.
          </p>
        </div>
      ) : (
        <>
          {/* Mobile customer cards */}
          <div className="grid grid-cols-1 gap-3 sm:hidden">
            {customers.map((customer) => (
              <article
                key={customer.id}
                className="min-w-0 rounded-xl border border-gray-200 bg-white p-4 shadow-sm"
              >
                <div className="flex min-w-0 items-start gap-3">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-700">
                    <Contact className="h-5 w-5" />
                  </span>

                  <div className="min-w-0 flex-1">
                    <Link
                      href={`/customers/${customer.id}`}
                      className="block break-words font-bold text-blue-700 hover:text-blue-900 hover:underline"
                    >
                      {customer.name}
                    </Link>

                    <div className="mt-2 flex flex-col gap-y-2 text-xs text-gray-500">
                      <span className="inline-flex min-w-0 items-center gap-1">
                        <Store className="h-3.5 w-3.5 shrink-0" />
                        <span className="break-words">
                          {customer.shopName || "اسم المحل غير مسجل"}
                        </span>
                      </span>

                      <span className="inline-flex min-w-0 items-center gap-1">
                        <Receipt className="h-3.5 w-3.5 shrink-0" />
                        <span dir="ltr" className="break-all">
                          {customer.taxNumber || "السجل الضريبي غير مسجل"}
                        </span>
                      </span>

                      <span className="inline-flex min-w-0 items-center gap-1">
                        <Phone className="h-3.5 w-3.5 shrink-0" />
                        <span dir="ltr" className="break-all">
                          {customer.phone || "غير مسجل"}
                        </span>
                      </span>
                    </div>
                  </div>
                </div>

                <div className="mt-4 flex items-center justify-between gap-3 border-t border-gray-100 pt-3">
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <FileText className="h-4 w-4 text-gray-400" />
                    <span>عدد الفواتير</span>
                    <strong className="text-gray-900">
                      {customer._count.invoices}
                    </strong>
                  </div>

                  {/* الحذف للأدمن فقط */}
                  {isAdmin && (
                    <form action={deleteCustomer}>
                      <input type="hidden" name="id" value={customer.id} />

                      <button
                        type="submit"
                        className="inline-flex items-center gap-1.5 rounded-lg bg-red-50 px-3 py-2 text-xs font-semibold text-red-600 transition hover:bg-red-100"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        حذف
                      </button>
                    </form>
                  )}
                </div>
              </article>
            ))}
          </div>

          {/* Desktop table */}
      <div className={`${ui.tableCard} hidden overflow-hidden sm:block`}>
  <div className="overflow-x-auto">
    <table className="w-full min-w-[700px] text-right">
      <thead className="border-b border-gray-200 bg-gray-50">
        <tr>
          <th className={`${ui.th} px-5 py-4`}>الاسم</th>
          <th className={`${ui.th} px-5 py-4`}>السجل الضريبي</th>
          <th className={`${ui.th} px-5 py-4`}>الموبايل</th>
          <th className={`${ui.th} px-5 py-4 text-center`}>
            عدد الفواتير
          </th>
          {isAdmin && (
            <th className={`${ui.th} px-5 py-4 text-center`}>
              إجراء
            </th>
          )}
        </tr>
      </thead>

      <tbody className="divide-y divide-gray-100">
        {customers.map((customer) => (
          <tr
            key={customer.id}
            className="group transition-colors hover:bg-blue-50/40"
          >
            <td className={`${ui.td} px-5 py-4`}>
              <Link
                href={`/customers/${customer.id}`}
                className="font-semibold text-gray-800 transition-colors hover:text-blue-700 hover:underline"
              >
                {customer.name}
              </Link>
            </td>

            <td className={`${ui.td} px-5 py-4`}>
              <span
                dir="ltr"
                className="inline-block text-sm text-gray-600"
              >
                {customer.taxNumber || "-"}
              </span>
            </td>

            <td className={`${ui.td} px-5 py-4`}>
              <span
                dir="ltr"
                className="inline-block text-sm text-gray-600"
              >
                {customer.phone || "-"}
              </span>
            </td>

            <td className={`${ui.td} px-5 py-4 text-center`}>
              <span className="inline-flex min-w-9 items-center justify-center rounded-lg bg-blue-50 px-3 py-1.5 text-sm font-bold text-blue-700">
                {customer._count.invoices}
              </span>
            </td>

            {isAdmin && (
              <td className={`${ui.td} px-5 py-4 text-center`}>
                <form action={deleteCustomer}>
                  <input
                    type="hidden"
                    name="id"
                    value={customer.id}
                  />

                  <button
                    type="submit"
                    className="inline-flex items-center justify-center rounded-lg border border-red-100 bg-red-50 px-4 py-2 text-xs font-semibold text-red-600 transition hover:border-red-200 hover:bg-red-100 active:scale-95"
                  >
                    حذف
                  </button>
                </form>
              </td>
            )}
          </tr>
        ))}
      </tbody>
    </table>
  </div>
</div>
        </>
      )}
    </section>
  );
}

export default function CustomersPage() {
  return (
    <main
      dir="rtl"
      className={`${ui.page} w-full min-w-0 max-w-full space-y-5 sm:space-y-6`}
    >
      {/* Header */}
      <header className="flex min-w-0 items-center gap-3">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-700 sm:h-12 sm:w-12">
          <Users className="h-6 w-6" />
        </span>

        <div className="min-w-0">
          <h1 className="text-xl font-extrabold tracking-tight text-gray-900 sm:text-2xl">
            العملاء
          </h1>

          <p className="mt-1 text-xs text-gray-500 sm:text-sm">
            إدارة بيانات العملاء ومتابعة فواتيرهم.
          </p>
        </div>
      </header>

      {/* Add Customer */}
      <section className={`${ui.card} min-w-0`}>
        <div className="mb-4 flex items-center gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
            <UserPlus className="h-5 w-5" />
          </span>

          <div className="min-w-0">
            <h2 className="font-bold text-gray-800">إضافة عميل جديد</h2>

            <p className="mt-1 text-xs text-gray-500">
              أدخل اسم العميل ورقم هاتفه وبيانات المحل.
            </p>
          </div>
        </div>

        <AddCustomerForm />
      </section>

      {/* Customers list */}
      <Suspense
        fallback={
          <div className="space-y-3" aria-busy="true">
            <div className="h-16 animate-pulse rounded-xl bg-gray-100" />
            <div className="h-24 animate-pulse rounded-xl bg-gray-100" />
            <div className="h-24 animate-pulse rounded-xl bg-gray-100" />
          </div>
        }
      >
        <CustomersTable />
      </Suspense>
    </main>
  );
}