"use client";
export default function PrintButton() { return <button onClick={() => window.print()} className="rounded-xl bg-gray-900 px-4 py-2 text-white print:hidden">طباعة عرض السعر</button>; }
