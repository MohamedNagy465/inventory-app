"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "../../lib/prisma";
import { getSession } from "../../lib/auth";

// من يقدر يضيف عملاء: المدير والموظف والمندوب
const ALLOWED = ["ADMIN", "EMPLOYEE", "REP"];

type CustomerResult = {
  id: number;
  name: string;
  phone: string | null;
  shopName: string | null;
  taxNumber: string | null;
};

type Result =
  | {
      ok: true;
      customer: CustomerResult;
      existed: boolean;
    }
  | { ok: false; error: string };

const ARABIC_DIGITS = "٠١٢٣٤٥٦٧٨٩";

// الأرقام العربية تتحوّل للاتينية
function normalizeDigits(value: string) {
  return value
    .trim()
    .replace(/[٠-٩]/g, (d) => String(ARABIC_DIGITS.indexOf(d)));
}

// دالة إضافة العميل المشتركة بين صفحة العملاء ونافذة المندوب
export async function createCustomer(input: {
  name: string;
  phone?: string;
  /** اسم المحل (اختياري) */
  shopName?: string;
  /** السجل الضريبي (اختياري) */
  taxNumber?: string;
  /** لو فيه عميل بنفس الاسم يرجّعه بدل ما يكرره (يستخدمها المندوب) */
  reuseExistingByName?: boolean;
}): Promise<Result> {
  const session = await getSession();
  if (!session || !ALLOWED.includes(session.role)) {
    return { ok: false, error: "غير مسموح بإضافة عملاء" };
  }

  const name =
    typeof input?.name === "string"
      ? input.name.trim().replace(/\s+/g, " ")
      : "";
  if (name.length < 2) {
    return { ok: false, error: "اكتب اسم العميل (حرفان على الأقل)" };
  }
  if (name.length > 100) {
    return { ok: false, error: "اسم العميل طويل جدًا" };
  }

  const phone =
    typeof input?.phone === "string" ? normalizeDigits(input.phone) : "";
  if (phone && !/^[0-9+\-\s()]{5,20}$/.test(phone)) {
    return { ok: false, error: "رقم الموبايل غير صحيح" };
  }

  // اسم المحل
  const shopName =
    typeof input?.shopName === "string"
      ? input.shopName.trim().replace(/\s+/g, " ")
      : "";
  if (shopName.length > 100) {
    return { ok: false, error: "اسم المحل طويل جدًا" };
  }

  // السجل الضريبي (يتخزن نص عشان الأصفار في الأول متتشالش)
  const taxNumber =
    typeof input?.taxNumber === "string"
      ? normalizeDigits(input.taxNumber)
      : "";
  if (taxNumber && !/^[0-9\-\s]{3,30}$/.test(taxNumber)) {
    return { ok: false, error: "السجل الضريبي غير صحيح (أرقام فقط)" };
  }

  const select = {
    id: true,
    name: true,
    phone: true,
    shopName: true,
    taxNumber: true,
  } as const;

  try {
    if (input.reuseExistingByName) {
      const existing = await prisma.customer.findFirst({
        where: { name },
        select,
      });
      if (existing) return { ok: true, customer: existing, existed: true };
    }

    const customer = await prisma.customer.create({
      data: {
        name,
        phone: phone || null,
        shopName: shopName || null,
        taxNumber: taxNumber || null,
      },
      select,
    });

    revalidatePath("/customers");
    revalidatePath("/rep");
    revalidatePath("/invoices");
    return { ok: true, customer, existed: false };
  } catch (error) {
    console.error("createCustomer failed:", error);
    return { ok: false, error: "تعذر إضافة العميل، حاول مرة أخرى" };
  }
}

export type AddCustomerState = {
  ok: boolean;
  message: string;
  ts: number;
  values?: {
    name: string;
    phone: string;
    shopName: string;
    taxNumber: string;
  };
} | null;

// أكشن الفورم: بترجّع رسالة نجاح أو خطأ تظهر للمستخدم
export async function addCustomerAction(
  _prev: AddCustomerState,
  formData: FormData
): Promise<AddCustomerState> {
  const values = {
    name: String(formData.get("name") ?? ""),
    phone: String(formData.get("phone") ?? ""),
    shopName: String(formData.get("shopName") ?? ""),
    taxNumber: String(formData.get("taxNumber") ?? ""),
  };

  const result = await createCustomer(values);

  if (!result.ok) {
    return { ok: false, message: result.error, ts: Date.now(), values };
  }

  return {
    ok: true,
    message: `تمت إضافة العميل "${result.customer.name}" بنجاح`,
    ts: Date.now(),
  };
}