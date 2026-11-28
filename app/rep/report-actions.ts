
"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "../../lib/prisma";
import { getSession } from "../../lib/auth";
import { computeRepDaily } from "../../lib/rep-report";

type Result =
  | { ok: true; updated: boolean }
  | { ok: false; error: string };

// إرسال تقرير نهاية اليوم للمندوب.
// الحسابات تتم على السيرفر ولا نعتمد على أرقام الواجهة.
export async function submitDailyReport(input: {
  note?: string;
}): Promise<Result> {
  const session = await getSession();

  if (!session || session.role !== "REP") {
    return { ok: false, error: "غير مسموح بإرسال التقرير" };
  }

  const note =
    typeof input?.note === "string"
      ? input.note.trim().slice(0, 300)
      : "";

  try {
    const d = await computeRepDaily(session.userId);

    // بداية اليوم بتوقيت السعودية
    const now = new Date();

    const riyadhDate = new Date(
      now.toLocaleString("en-US", {
        timeZone: "Asia/Riyadh",
      }),
    );

    riyadhDate.setHours(0, 0, 0, 0);

    const reportDate = riyadhDate;

    // البحث عن تقرير اليوم للمندوب نفسه
    const existing = await prisma.dailyReport.findFirst({
      where: {
        userId: session.userId,
        reportDate,
      },
      select: {
        id: true,
      },
    });

    const data = {
      reportDate,
      invoiceCount: d.invoiceCount,
      totalSales: d.totalSales,
      collected: d.collected,
      creditToday: d.creditToday,
      outstanding: d.outstanding,
      note: note || null,
      sentAt: new Date(),
    };

    if (existing) {
      await prisma.dailyReport.update({
        where: {
          id: existing.id,
        },
        data,
      });
    } else {
      await prisma.dailyReport.create({
        data: {
          ...data,
          userId: session.userId,
        },
      });
    }

    revalidatePath("/rep");
    revalidatePath("/dashboard");
    revalidatePath("/daily-reports");

    return {
      ok: true,
      updated: !!existing,
    };
  } catch (error) {
    console.error("submitDailyReport failed:", error);

    return {
      ok: false,
      error: "حدث خطأ أثناء إرسال التقرير، حاول مرة أخرى",
    };
  }
}
