import { prisma } from "../../../../lib/prisma";
import { requireRole } from "../../../../lib/auth";
import QuotationForm from "../QuotationForm";

export default async function NewQuotationPage() {
  await requireRole(["REP", "ADMIN"]);
  const [products, customers] = await Promise.all([
    prisma.product.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true, price: true } }),
    prisma.customer.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true, phone: true } }),
  ]);
  return <main className="mx-auto max-w-5xl p-4 md:p-6" dir="rtl"><QuotationForm products={products} customers={customers}/></main>;
}
