
"use client";

import { useActionState } from "react";

import {
  CheckCircle2,
  AlertCircle,
  Send,
  Fuel,
  Receipt,
} from "lucide-react";

import { ui } from "../../lib/ui";

import {
  saveDailyReport,
  type ReportFormState,
} from "./actions";

export default function ReportForm({
  date,
  defaults,
  alreadySaved,
}: {
  date: string;

  defaults: {
    fuel: number;
    otherExpenses: number;
    note: string;
  };

  alreadySaved: boolean;
}) {
  const [
    state,
    formAction,
    pending,
  ] = useActionState<
    ReportFormState,
    FormData
  >(saveDailyReport, null);

  const v =
    state && !state.ok
      ? state.values
      : undefined;

  return (
    <form
      key={`${date}-${state?.ts ?? "initial"}`}
      action={formAction}
      className="grid min-w-0 grid-cols-1 gap-3 sm:grid-cols-2"
    >
      <input
        type="hidden"
        name="date"
        value={date}
      />

      <label className="block min-w-0 text-sm font-medium text-gray-700">
        <span className="inline-flex items-center gap-1.5">
          <Fuel className="h-4 w-4 text-gray-400" />
          البنزين
        </span>

        <input
          name="fuel"
          type="number"
          inputMode="decimal"
          step="0.01"
          min="0"
          defaultValue={
            v?.fuel ?? defaults.fuel
          }
          className={`${ui.input} mt-1 w-full min-w-0`}
          dir="ltr"
        />
      </label>

      <label className="block min-w-0 text-sm font-medium text-gray-700">
        <span className="inline-flex items-center gap-1.5">
          <Receipt className="h-4 w-4 text-gray-400" />
          المصروفات الأخرى
        </span>

        <input
          name="otherExpenses"
          type="number"
          inputMode="decimal"
          step="0.01"
          min="0"
          defaultValue={
            v?.otherExpenses ??
            defaults.otherExpenses
          }
          className={`${ui.input} mt-1 w-full min-w-0`}
          dir="ltr"
        />
      </label>

      <label className="block min-w-0 text-sm font-medium text-gray-700 sm:col-span-2">
        ملاحظات

        <span className="mr-1 text-xs font-normal text-gray-400">
          (اختياري)
        </span>

        <textarea
          name="note"
          rows={2}
          maxLength={500}
          defaultValue={
            v?.note ?? defaults.note
          }
          placeholder="أي توضيح عن اليوم..."
          className={`${ui.input} mt-1 w-full min-w-0`}
        />
      </label>

      <button
        type="submit"
        disabled={pending}
        className={`${ui.btn} flex w-full items-center justify-center gap-2 disabled:opacity-60 sm:col-span-2 sm:w-auto sm:justify-self-end`}
      >
        <Send className="h-4 w-4" />

        {pending
          ? "جارٍ الحفظ..."
          : alreadySaved
            ? "تحديث التقرير المعتمد"
            : "اعتماد تقرير اليوم"}
      </button>

      {state && (
        <p
          role="status"
          className={`flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium sm:col-span-2 ${
            state.ok
              ? "bg-emerald-50 text-emerald-700"
              : "bg-red-50 text-red-700"
          }`}
        >
          {state.ok ? (
            <CheckCircle2 className="h-4 w-4 shrink-0" />
          ) : (
            <AlertCircle className="h-4 w-4 shrink-0" />
          )}

          {state.message}
        </p>
      )}
    </form>
  );
}
