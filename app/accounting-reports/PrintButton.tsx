"use client";

import { Printer } from "lucide-react";
import { ui } from "../../lib/ui";

export default function PrintButton() {
  return (
    <button
      type="button"
      onClick={() => window.print()}
      className={ui.btn + " inline-flex items-center gap-2 print:hidden"}
    >
      <Printer className="h-4 w-4" />
      طباعة
    </button>
  );
}