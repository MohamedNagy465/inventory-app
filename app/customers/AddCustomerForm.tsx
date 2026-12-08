
"use client";

import { useActionState } from "react";
import { UserPlus, CheckCircle2, AlertCircle } from "lucide-react";
import { ui } from "../../lib/ui";
import { addCustomerAction, type AddCustomerState } from "./actions";

export default function AddCustomerForm() {
  const [state, formAction, pending] = useActionState<
    AddCustomerState,
    FormData
  >(addCustomerAction, null);

  const values = state && !state.ok ? state.values : undefined;

  return (
    <form
      key={state?.ts ?? "initial"}
      action={formAction}
      className="grid min-w-0 grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 lg:items-end"
    >
      {/* اسم العميل */}
      <label className="block min-w-0 text-sm font-medium text-gray-700">
        اسم العميل
        <input
          name="name"
          placeholder="مثال: أحمد محمد"
          required
          maxLength={100}
          defaultValue={values?.name}
          className={`${ui.input} mt-1 w-full min-w-0`}
        />
      </label>

      {/* رقم الموبايل */}
      <label className="block min-w-0 text-sm font-medium text-gray-700">
        رقم الموبايل
        <span className="mr-1 text-xs font-normal text-gray-400">
          (اختياري)
        </span>
        <input
          name="phone"
          type="tel"
          inputMode="tel"
          placeholder="01xxxxxxxxx"
          maxLength={30}
          defaultValue={values?.phone}
          className={`${ui.input} mt-1 w-full min-w-0`}
          dir="ltr"
        />
      </label>

      {/* السجل الضريبي */}
      <label className="block min-w-0 text-sm font-medium text-gray-700">
        السجل الضريبي
        <span className="mr-1 text-xs font-normal text-gray-400">
          (اختياري)
        </span>
        <input
          name="taxNumber"
          inputMode="numeric"
          placeholder="الرقم الضريبي"
          maxLength={30}
          defaultValue={values?.taxNumber}
          className={`${ui.input} mt-1 w-full min-w-0`}
          dir="ltr"
        />
      </label>

      {/* زر الإضافة */}
      <button
        type="submit"
        disabled={pending}
        className={`${ui.btn} flex w-full items-center justify-center gap-2 disabled:opacity-60 sm:col-span-2 lg:col-span-3 lg:w-auto lg:justify-self-end`}
      >
        <UserPlus className="h-4 w-4" />
        {pending ? "جارٍ الإضافة..." : "إضافة العميل"}
      </button>

      {/* رسالة النجاح أو الخطأ */}
      {state && (
        <p
          role="status"
          className={`flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium sm:col-span-2 lg:col-span-3 ${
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
