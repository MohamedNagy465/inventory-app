"use server";

import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { prisma } from "../../../lib/prisma";
import { requireRole } from "../../../lib/auth";

export async function createQuotation(input: {
  customerId?: number | null;
  expiryDate?: string | null;
  note?: string;
  discount?: number;
  items: { productId: number; quantity: number; unitPrice: number }[];
}) {
  const session = await requireRole(["REP", "ADMIN"]);
  if (!Array.isArray(input.items) || input.items.length === 0) throw new Error("أضف منتجًا واحدًا على الأقل");
  const cleanItems = input.items.map((item) => {
    if (!Number.isInteger(item.productId) || !Number.isInteger(item.quantity) || item.quantity <= 0 || !Number.isFinite(item.unitPrice) || item.unitPrice < 0) throw new Error("بيانات أحد المنتجات غير صحيحة");
    return item;
  });
  const products = await prisma.product.findMany({ where: { id: { in: cleanItems.map((i) => i.productId) } }, select: { id: true } });
  if (products.length !== new Set(cleanItems.map((i) => i.productId)).size) throw new Error("يوجد منتج غير صالح");
  if (input.customerId) {
    const customer = await prisma.customer.findUnique({ where: { id: input.customerId }, select: { id: true } });
    if (!customer) throw new Error("العميل غير موجود");
  }
  const subtotal = cleanItems.reduce((sum, item) => sum + item.quantity * item.unitPrice, 0);
  const discount = Number(input.discount || 0);
  if (!Number.isFinite(discount) || discount < 0 || discount > subtotal) throw new Error("قيمة الخصم غير صحيحة");
  const total = subtotal - discount;
  const quotationNo = `QT-${new Date().toISOString().slice(0, 10).replaceAll("-", "")}-${randomUUID().slice(0, 6).toUpperCase()}`;
  const quotation = await prisma.quotation.create({
    data: {
      quotationNo,
      status: "DRAFT",
      customerId: input.customerId || null,
      userId: session.userId,
      expiryDate: input.expiryDate ? new Date(input.expiryDate) : null,
      note: input.note?.trim() || null,
      subtotal,
      discount,
      total,
      items: { create: cleanItems.map((item) => ({ productId: item.productId, quantity: item.quantity, unitPrice: item.unitPrice })) },
    },
    select: { id: true },
  });
  revalidatePath("/rep/quotations");
  return { id: quotation.id };
}
