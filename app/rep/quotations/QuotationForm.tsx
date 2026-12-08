"use client";
import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { createQuotation } from "./actions";

type Product = { id: number; name: string; price: number };
type Customer = { id: number; name: string; phone: string | null };
type Line = { key: number; productId: string; quantity: number; unitPrice: number };
export default function QuotationForm({ products, customers }: { products: Product[]; customers: Customer[] }) {
  const router = useRouter();
  const [customerId, setCustomerId] = useState("");
  const [lines, setLines] = useState<Line[]>([{ key: 1, productId: "", quantity: 1, unitPrice: 0 }]);
  const [discount, setDiscount] = useState(0);
  const [expiryDate, setExpiryDate] = useState("");
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const subtotal = useMemo(() => lines.reduce((sum, line) => sum + (Number(line.quantity) || 0) * (Number(line.unitPrice) || 0), 0), [lines]);
  const total = Math.max(0, subtotal - discount);
  const money = (n: number) => `${n.toLocaleString("ar-SA", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} ر.س`;
  function patch(key: number, changes: Partial<Line>) { setLines((prev) => prev.map((line) => line.key === key ? { ...line, ...changes } : line)); }
  function chooseProduct(key: number, id: string) { const p = products.find((x) => x.id === Number(id)); patch(key, { productId: id, unitPrice: p?.price ?? 0 }); }
  async function submit(e: React.FormEvent) { e.preventDefault(); setError(""); if (lines.some(l => !l.productId || l.quantity <= 0)) { setError("اختار المنتجات وحدد كمية صحيحة لكل بند"); return; } if (discount < 0 || discount > subtotal) { setError("الخصم لا يمكن أن يتجاوز الإجمالي"); return; } setBusy(true); try { const result = await createQuotation({ customerId: customerId ? Number(customerId) : null, expiryDate: expiryDate || null, note, discount, items: lines.map(l => ({ productId: Number(l.productId), quantity: l.quantity, unitPrice: l.unitPrice })) }); router.push(`/rep/quotations/${result.id}`); router.refresh(); } catch (err) { setError(err instanceof Error ? err.message : "حدث خطأ أثناء حفظ العرض"); setBusy(false); } }
  return <form onSubmit={submit} className="space-y-5">
    <div className="flex flex-wrap items-center justify-between gap-3"><div><h1 className="text-2xl font-bold">إنشاء عرض سعر</h1><p className="mt-1 text-sm text-gray-500">تسعير مستقل لا يؤثر على المخزون أو الفواتير</p></div><button type="button" onClick={() => router.back()} className="rounded-xl border px-4 py-2">رجوع</button></div>
    <section className="rounded-2xl border bg-white p-4 shadow-sm"><h2 className="mb-3 font-semibold">بيانات العميل</h2><label className="mb-1 block text-sm text-gray-600">العميل</label><select value={customerId} onChange={e=>setCustomerId(e.target.value)} className="w-full rounded-xl border p-3"><option value="">بدون عميل</option>{customers.map(c=><option key={c.id} value={c.id}>{c.name}{c.phone ? ` - ${c.phone}` : ""}</option>)}</select></section>
    <section className="space-y-3 rounded-2xl border bg-white p-4 shadow-sm"><div className="flex items-center justify-between"><h2 className="font-semibold">المنتجات</h2><button type="button" onClick={()=>setLines(prev=>[...prev,{key:Math.max(0,...prev.map(l=>l.key))+1,productId:"",quantity:1,unitPrice:0}])} className="rounded-lg border px-3 py-2 text-sm">+ إضافة بند</button></div>
      {lines.map((line,i)=><div key={line.key} className="grid grid-cols-1 gap-3 rounded-xl bg-gray-50 p-3 md:grid-cols-[2fr_1fr_1fr_1fr_auto] md:items-end"><div><label className="mb-1 block text-sm">المنتج</label><select value={line.productId} onChange={e=>chooseProduct(line.key,e.target.value)} className="w-full rounded-lg border bg-white p-2.5"><option value="">اختيار منتج</option>{products.map(p=><option key={p.id} value={p.id}>{p.name}</option>)}</select></div><div><label className="mb-1 block text-sm">الكمية</label><input type="number" min="1" step="1" value={line.quantity} onChange={e=>patch(line.key,{quantity:Number(e.target.value)})} className="w-full rounded-lg border p-2.5"/></div><div><label className="mb-1 block text-sm">سعر الوحدة</label><input type="number" min="0" step="0.01" value={line.unitPrice} onChange={e=>patch(line.key,{unitPrice:Number(e.target.value)})} className="w-full rounded-lg border p-2.5"/></div><div><label className="mb-1 block text-sm">الإجمالي</label><div className="rounded-lg bg-white p-2.5 font-medium">{money(line.quantity*line.unitPrice)}</div></div><button type="button" onClick={()=>setLines(prev=>prev.length>1?prev.filter(l=>l.key!==line.key):prev)} className="rounded-lg border px-3 py-2 text-red-600" title="حذف البند">حذف</button></div>)}
    </section>
    <section className="grid gap-4 md:grid-cols-2"><div className="space-y-3 rounded-2xl border bg-white p-4 shadow-sm"><h2 className="font-semibold">تفاصيل العرض</h2><div><label className="mb-1 block text-sm">تاريخ انتهاء العرض</label><input type="date" value={expiryDate} onChange={e=>setExpiryDate(e.target.value)} className="w-full rounded-xl border p-3"/></div><div><label className="mb-1 block text-sm">ملاحظات</label><textarea value={note} onChange={e=>setNote(e.target.value)} rows={3} className="w-full rounded-xl border p-3" placeholder="ملاحظات إضافية..."/></div></div><div className="space-y-3 rounded-2xl border bg-white p-4 shadow-sm"><h2 className="font-semibold">الإجماليات</h2><div className="flex justify-between"><span>الإجمالي قبل الخصم</span><strong>{money(subtotal)}</strong></div><div><label className="mb-1 block text-sm">الخصم (قيمة)</label><input type="number" min="0" max={subtotal} step="0.01" value={discount} onChange={e=>setDiscount(Number(e.target.value))} className="w-full rounded-xl border p-3"/></div><div className="flex justify-between border-t pt-3 text-lg"><strong>الإجمالي النهائي</strong><strong>{money(total)}</strong></div></div></section>
    {error && <p className="rounded-xl bg-red-50 p-3 text-red-700">{error}</p>}<div className="flex justify-end"><button disabled={busy} className="rounded-xl bg-blue-600 px-6 py-3 font-medium text-white disabled:opacity-60">{busy ? "جارٍ الحفظ..." : "حفظ عرض السعر"}</button></div>
  </form>;
}
