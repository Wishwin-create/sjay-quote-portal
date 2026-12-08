import { useState, type ReactNode } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { quoteSchema, type QuoteFormValues } from "../lib/schemas";
import { PROJECT_TYPES, CURRENCIES } from "../lib/types";
import { api, ApiError } from "../lib/api";

// Shared Tailwind styles for every input
const inputClass =
  "mt-1 block w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-900 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200 aria-[invalid=true]:border-red-500";

// Accessibility attributes for an input: its id, whether it is invalid,and which element holds its error message
function a11y(id: string, error?: string) {
  return {
    id,
    "aria-invalid": error ? true : undefined,
    "aria-describedby": error ? `${id}-error` : undefined,
  };
}

// Reusable wrapper: label + input (children) + inline error message.
function Field({
  id,
  label,
  error,
  hint,
  children,
}: {
  id: string;
  label: string;
  error?: string;
  hint?: string;
  children: ReactNode;
}) {
  return (
    <div>
      <label htmlFor={id} className="block text-sm font-medium text-slate-700">
        {label}
        {hint && <span className="ml-1 font-normal text-slate-500">({hint})</span>}
      </label>
      {children}
      {error && (
        <p id={`${id}-error`} role="alert" className="mt-1 text-sm text-red-600">
          {error}
        </p>
      )}
    </div>
  );
}

export default function QuoteForm() {
  const [submitted, setSubmitted] = useState(false);// true shows the confirmation panel
  const [serverError, setServerError] = useState<string | null>(null);// general error banner
 

  const {
    register,
    handleSubmit,
    setError,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<QuoteFormValues>({
    resolver: zodResolver(quoteSchema),// use the Zod rules for validation
    defaultValues: {
      fullName: "",
      email: "",
      phone: "",
      projectType: "" as QuoteFormValues["projectType"],
      budgetAmount: "",
      currency: "LKR",
      description: "",
    },
  });

  // Runs only after client-side validation passes
  const onSubmit = async (values: QuoteFormValues) => {
    setServerError(null);
    try {
      await api("/leads", {
        method: "POST",
        body: JSON.stringify({
          fullName: values.fullName,
          email: values.email,
          phone: values.phone || undefined,
          projectType: values.projectType,
          budget: { amount: Number(values.budgetAmount), currency: values.currency },
          description: values.description,
        }),
      });
      setSubmitted(true);
    } catch (err) {
      if (err instanceof ApiError) {
        // 400 from the server: show each message under its field
        if (err.details) {
          // Map server field names to form field names
          // (the server says budget.amount, the form uses budgetAmount)
          const fieldMap: Record<string, keyof QuoteFormValues> = {
            "budget.amount": "budgetAmount",
            "budget.currency": "currency",
          };
          for (const [key, message] of Object.entries(err.details)) {
            const field = (fieldMap[key] ?? key) as keyof QuoteFormValues;
            setError(field, { message });
          }
          return;
        }
        // Other API errors
        setServerError(err.message);
        return;
      }
      // Not an API erro
      setServerError("Could not reach the server. Please try again.");
    }
  };

  if (submitted) {
    return (
      <div role="status" className="rounded-2xl bg-white p-8 text-center shadow-sm ring-1 ring-slate-200">
        <h2 className="text-2xl font-semibold text-slate-900">Thank you!</h2>
        <p className="mt-2 text-slate-600">
          We received your project inquiry and will get back to you with an estimate soon.
        </p>
        <button
          type="button"
          onClick={() => {
            reset();// empty the form
            setSubmitted(false);
          }}
          className="mt-6 rounded-lg bg-blue-600 px-4 py-2 font-medium text-white hover:bg-blue-700"
        >
          Submit another inquiry
        </button>
      </div>
    );
  }

  return (
    // noValidate turns off the browser's own popups, so only our inline messages show
    <form
      onSubmit={handleSubmit(onSubmit)}
      noValidate
      className="space-y-5 rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200 sm:p-8"
    >
      <Field id="fullName" label="Full name" error={errors.fullName?.message}>
        <input type="text" autoComplete="name" className={inputClass} {...a11y("fullName", errors.fullName?.message)} {...register("fullName")} />
      </Field>

      <Field id="email" label="Email address" error={errors.email?.message}>
        <input type="email" autoComplete="email" className={inputClass} {...a11y("email", errors.email?.message)} {...register("email")} />
      </Field>

      <Field id="phone" label="Phone number" hint="optional" error={errors.phone?.message}>
        <input type="tel" autoComplete="tel" className={inputClass} {...a11y("phone", errors.phone?.message)} {...register("phone")} />
      </Field>

      <Field id="projectType" label="Project type" error={errors.projectType?.message}>
        <select className={inputClass} {...a11y("projectType", errors.projectType?.message)} {...register("projectType")}>
          <option value="">Select a project type</option>
          {PROJECT_TYPES.map((t) => (
            <option key={t} value={t}>
              {t}
            </option>
          ))}
        </select>
      </Field>

      <div className="grid grid-cols-3 gap-3">
        <div className="col-span-2">
          <Field id="budgetAmount" label="Estimated budget" error={errors.budgetAmount?.message}>
            <input type="number" min="0" step="any" inputMode="decimal" className={inputClass} {...a11y("budgetAmount", errors.budgetAmount?.message)} {...register("budgetAmount")} />
          </Field>
        </div>
        <Field id="currency" label="Currency" error={errors.currency?.message}>
          <select className={inputClass} {...a11y("currency", errors.currency?.message)} {...register("currency")}>
            {CURRENCIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </Field>
      </div>

      <Field id="description" label="Project description" error={errors.description?.message}>
        <textarea rows={5} className={inputClass} {...a11y("description", errors.description?.message)} {...register("description")} />
      </Field>
 
      {/* General server error banner (rate limit, network problem) */}
      {serverError && (
        <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
          {serverError}
        </p>
      )}

      <button
        type="submit"
        disabled={isSubmitting}
        className="w-full rounded-lg bg-blue-600 px-4 py-2.5 font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {isSubmitting ? "Sending..." : "Request a quote"}
      </button>
    </form>
  );
}