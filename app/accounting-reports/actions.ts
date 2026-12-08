
"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "../../lib/prisma";
import { getSession } from "../../lib/auth";
import {
  getDayFigures,
  isValidDate,
  riyadhToday,
} from "./data";

const ARABIC_DIGITS = "٠١٢٣٤٥٦٧٨٩";

export type ReportFormState = {
  ok: boolean;
  message: string;
  ts: number;
  values?: {
    fuel: string;
    otherExpenses: string;
    note: string;
  };
} | null;

function parseAmount(raw: string): number | null {
  const normalized = raw
    .trim()
    .replace(/[٠-٩]/g, (d) =>
      String(ARABIC_DIGITS.indexOf(d))
    )
    .replace(/٫/g, ".")
    .replace(/,/g, "");

  if (normalized === "") return 0;

  const n = Number(normalized);

  if (
    !Number.isFinite(n) ||
    n < 0 ||
    n > 1_000_000_000
  ) {
    return null;
  }

  return Math.round(n * 100) / 100;
}

export async function saveDailyReport(
  _prev: ReportFormState,
  formData: FormData
): Promise<ReportFormState> {
  const values = {
    fuel: String(formData.get("fuel") ?? ""),
    otherExpenses: String(
      formData.get("otherExpenses") ?? ""
    ),
    note: String(formData.get("note") ?? ""),
  };

  const fail = (
    message: string
  ): ReportFormState => ({
    ok: false,
    message,
    ts: Date.now(),
    values,
  });

  const session = await getSession();

  if (!session || session.role !== "ADMIN") {
    return fail("غير مسموح باعتماد التقارير");
  }

  const date = String(
    formData.get("date") ?? ""
  );

  if (!isValidDate(date)) {
    return fail("تاريخ التقرير غير صحيح");
  }

  if (date > riyadhToday()) {
    return fail(
      "لا يمكن اعتماد تقرير ليوم لم يأتِ بعد"
    );
  }

  const fuel = parseAmount(values.fuel);

  const otherExpenses = parseAmount(
    values.otherExpenses
  );

  if (
    fuel === null ||
    otherExpenses === null
  ) {
    return fail(
      "تأكد أن البنزين والمصروفات أرقام صحيحة (٠ أو أكبر)"
    );
  }

  try {
    const f = await getDayFigures(date);

    const data = {
      invoiceCount: f.invoiceCount,
      sales: f.sales,
      cashSales: f.paidToday,
      creditSales: f.creditToday,
      oldCollections: f.oldCollections,
      inputs: f.inputs,
      purchases: f.purchases,

      // إدخال يدوي
      fuel,
      otherExpenses,

      outstanding: f.outstanding,

      note:
        values.note.trim().slice(0, 500) || null,

      userId: session.userId,
    };

    await prisma.accountingReport.upsert({
      where: {
        reportDate: date,
      },

      create: {
        reportDate: date,
        ...data,
      },

      update: data,
    });

    revalidatePath("/accounting-reports");
    revalidatePath(
      "/accounting-reports/summary"
    );

    return {
      ok: true,
      message: `تم اعتماد تقرير يوم ${date}`,
      ts: Date.now(),
    };
  } catch (error) {
    console.error(
      "saveDailyReport failed:",
      error
    );

    return fail(
      "تعذر اعتماد التقرير، حاول مرة أخرى"
    );
  }
}
