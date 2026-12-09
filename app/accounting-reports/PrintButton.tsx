"use client";

import { Printer } from "lucide-react";
import { ui } from "../../lib/ui";

export default function PrintButton({
  fileName,
}: {
  fileName?: string;
}) {
  function handlePrint() {
    const oldTitle = document.title;

    if (fileName) {
      // Chrome بيستخدم عنوان الصفحة كاسم افتراضي لملف الـ PDF
      document.title = fileName;

      window.addEventListener(
        "afterprint",
        () => {
          document.title = oldTitle;
        },
        { once: true }
      );
    }

    window.print();
  }

  return (
    <button
      type="button"
      onClick={handlePrint}
      className={ui.btn + " inline-flex items-center gap-2 print:hidden"}
    >
      <Printer className="h-4 w-4" />
      طباعة
    </button>
  );
}