"use client";

import { useState } from "react";
import { Plus, X } from "lucide-react";
import RepForm from "./RepForm";

type Product = { id: number; name: string; price: number; stock: number };
type Customer = { id: number; name: string };

export default function NewTransactionPanel({
  products,
  customers,
  repName,
}: {
  products: Product[];
  customers: Customer[];
  repName: string;
}) {
  const [open, setOpen] = useState(false);

  return (
    <section id="new-transaction" className="scroll-mt-6">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-blue-100 bg-blue-50/60 p-4">
        <div>
          <h2 className="font-bold text-gray-900">عملية بيع جديدة</h2>
          <p className="mt-1 text-sm text-gray-600">ابدأ عملية بيع عند الحاجة، نموذج البيع مخفي لتسهيل متابعة الصفحة.</p>
        </div>
        <button
          type="button"
          onClick={() => setOpen((value) => !value)}
          aria-expanded={open}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-blue-700"
        >
          {open ? <X className="h-4 w-4" aria-hidden="true" /> : <Plus className="h-4 w-4" aria-hidden="true" />}
          {open ? "إغلاق نموذج البيع" : "بدء عملية بيع"}
        </button>
      </div>

      {open && (
        <div className="mt-3 rounded-xl border border-gray-200 bg-white p-4 shadow-sm sm:p-6">
          <RepForm products={products} customers={customers} repName={repName} />
        </div>
      )}
    </section>
  );
}
