"use client";

import { useEffect, useMemo, useState } from "react";

import { CheckCircle2, Loader2 } from "lucide-react";
import { useSearchParams } from "next/navigation";

import { postJson } from "@/lib/api";
import { cn } from "@/lib/utils";

export type InquiryFieldType = "text" | "email" | "tel" | "date" | "time" | "textarea" | "select";

export interface InquiryField {
  name: string;
  label: string;
  type: InquiryFieldType;
  placeholder?: string;
  helper?: string;
  options?: string[];
  rows?: number;
  span?: 1 | 2;
  required?: boolean;
  /** For date/time inputs: earliest allowed value. Date fields default to today. */
  min?: string;
  max?: string;
}

const EMAIL_PATTERN = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
const PHONE_PATTERN = /^\+?[\d\s\-()]{6,40}$/;

function todayIso() {
  const now = new Date();
  const offset = now.getTimezoneOffset() * 60_000;
  return new Date(now.getTime() - offset).toISOString().slice(0, 10);
}

function validateField(field: InquiryField, rawValue: string, today: string): string | null {
  const value = rawValue.trim();
  const required = field.required ?? true;

  if (!value) {
    return required ? `Please add your ${field.label.toLowerCase()}.` : null;
  }

  switch (field.type) {
    case "email":
      return EMAIL_PATTERN.test(value) ? null : "Please enter a valid email address, like name@example.com.";
    case "tel":
      return PHONE_PATTERN.test(value) ? null : "Please enter a valid phone number, like +92 300 1234567.";
    case "date": {
      const min = field.min ?? today;
      if (value < min) {
        return "Please choose today or a later date.";
      }
      if (field.max && value > field.max) {
        return "Please choose an earlier date.";
      }
      return null;
    }
    case "time":
      if ((field.min && value < field.min) || (field.max && value > field.max)) {
        return `Please choose a time between ${field.min ?? "00:00"} and ${field.max ?? "23:59"}.`;
      }
      return null;
    case "select":
      return field.options && !field.options.includes(value) ? "Please choose one of the listed options." : null;
    case "text":
    case "textarea":
      return value.length < 2 ? `Please add a little more detail for ${field.label.toLowerCase()}.` : null;
    default:
      return null;
  }
}

export function InquiryForm({
  title,
  summary,
  endpoint,
  submitLabel,
  successMessage,
  fields,
  initialValues,
  queryPrefill,
  note,
}: {
  title: string;
  summary: string;
  endpoint: string;
  submitLabel: string;
  successMessage: string;
  fields: InquiryField[];
  initialValues?: Record<string, string>;
  queryPrefill?: Array<{ param: string; field: string; allowedValues?: string[] }>;
  note?: string;
}) {
  const searchParams = useSearchParams();
  const resolvedInitialValues = useMemo(() => {
    const nextValues = fields.reduce<Record<string, string>>((acc, field) => {
      acc[field.name] = initialValues?.[field.name] ?? "";
      return acc;
    }, {});

    queryPrefill?.forEach(({ param, field, allowedValues }) => {
      const value = searchParams.get(param)?.trim().slice(0, 200);
      if (!value) {
        return;
      }
      if (allowedValues && !allowedValues.includes(value)) {
        return;
      }
      const target = fields.find((entry) => entry.name === field);
      if (target?.type === "select" && target.options && !target.options.includes(value)) {
        return;
      }
      nextValues[field] = value;
    });

    return nextValues;
  }, [fields, initialValues, queryPrefill, searchParams]);

  const [values, setValues] = useState<Record<string, string>>(resolvedInitialValues);
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [today, setToday] = useState("");

  useEffect(() => {
    setToday(todayIso());
  }, []);

  useEffect(() => {
    setValues(resolvedInitialValues);
  }, [resolvedInitialValues]);

  const payload = useMemo(
    () =>
      Object.fromEntries(
        Object.entries(values).map(([key, value]) => [key, value.trim() === "" ? null : value.trim()]),
      ),
    [values],
  );

  const handleChange = (name: string, nextValue: string) => {
    setValues((current) => ({
      ...current,
      [name]: nextValue,
    }));
    if (success) {
      setSuccess(null);
    }
    if (fieldErrors[name]) {
      const field = fields.find((entry) => entry.name === name);
      const message = field ? validateField(field, nextValue, today || todayIso()) : null;
      setFieldErrors((current) => {
        const next = { ...current };
        if (message) {
          next[name] = message;
        } else {
          delete next[name];
        }
        return next;
      });
    }
  };

  const handleBlur = (field: InquiryField) => {
    const message = validateField(field, values[field.name] ?? "", today || todayIso());
    setFieldErrors((current) => {
      const next = { ...current };
      if (message) {
        next[field.name] = message;
      } else {
        delete next[field.name];
      }
      return next;
    });
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (submitting) {
      return;
    }

    const currentToday = today || todayIso();
    const nextErrors = fields.reduce<Record<string, string>>((acc, field) => {
      const message = validateField(field, values[field.name] ?? "", currentToday);
      if (message) {
        acc[field.name] = message;
      }
      return acc;
    }, {});

    setFieldErrors(nextErrors);
    const firstInvalid = fields.find((field) => nextErrors[field.name]);
    if (firstInvalid) {
      document.getElementById(firstInvalid.name)?.focus();
      return;
    }

    setSubmitting(true);
    setError(null);
    setSuccess(null);

    try {
      await postJson(endpoint, payload);
      setSuccess(successMessage);
      setValues(
        fields.reduce<Record<string, string>>((acc, field) => {
          acc[field.name] = initialValues?.[field.name] ?? "";
          return acc;
        }, {}),
      );
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : "Something went wrong.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} noValidate aria-busy={submitting} className="hazel-card p-6 md:p-8">
      <div className="max-w-2xl">
        <p className="hazel-kicker text-[color:var(--hazel-soft-gold)]">{title}</p>
        <p className="mt-4 text-sm text-white/70 md:text-base">{summary}</p>
      </div>

      <div className="mt-8 grid gap-5 md:grid-cols-2">
        {fields.map((field) => {
          const spanClass = field.span === 2 ? "md:col-span-2" : "";
          const baseWrapper = cn("space-y-2", spanClass);
          const required = field.required ?? true;
          const fieldError = fieldErrors[field.name];
          const describedBy =
            [fieldError ? `${field.name}-error` : null, field.helper ? `${field.name}-helper` : null]
              .filter(Boolean)
              .join(" ") || undefined;
          const commonProps = {
            id: field.name,
            name: field.name,
            required,
            disabled: submitting,
            placeholder: field.placeholder,
            value: values[field.name] ?? "",
            "aria-invalid": fieldError ? true : undefined,
            "aria-describedby": describedBy,
            onBlur: () => handleBlur(field),
            onChange: (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
              handleChange(field.name, event.target.value),
          };
          const invalidClass = fieldError ? "border-red-400/70 focus:border-red-300" : "";
          const dateLimits =
            field.type === "date"
              ? { min: field.min ?? (today || undefined), max: field.max }
              : field.type === "time"
                ? { min: field.min, max: field.max }
                : {};

          return (
            <label key={field.name} className={baseWrapper}>
              <span className="hazel-label">
                {field.label}
                {required ? (
                  <span aria-hidden="true" className="ml-1 text-[color:var(--hazel-soft-gold)]">*</span>
                ) : (
                  <span className="ml-2 normal-case tracking-normal text-white/50">(optional)</span>
                )}
              </span>
              {field.type === "textarea" ? (
                <textarea
                  {...commonProps}
                  rows={field.rows ?? 5}
                  className={cn("hazel-input min-h-[8rem] resize-y border-x-0 border-t-0 px-0 py-3", invalidClass)}
                />
              ) : field.type === "select" ? (
                <select
                  {...commonProps}
                  className={cn("hazel-input appearance-none border-x-0 border-t-0 px-0 py-3", invalidClass)}
                >
                  <option value="">{field.placeholder ?? "Select one"}</option>
                  {field.options?.map((option) => (
                    <option key={option} value={option} className="bg-[color:var(--hazel-bg)]">
                      {option}
                    </option>
                  ))}
                </select>
              ) : (
                <input
                  {...commonProps}
                  {...dateLimits}
                  type={field.type}
                  autoComplete={
                    field.type === "email" ? "email" : field.type === "tel" ? "tel" : field.name === "name" ? "name" : undefined
                  }
                  className={cn("hazel-input border-x-0 border-t-0 px-0 py-3", invalidClass)}
                />
              )}
              {field.helper ? (
                <p id={`${field.name}-helper`} className="text-xs text-white/60">
                  {field.helper}
                </p>
              ) : null}
              {fieldError ? (
                <p id={`${field.name}-error`} role="alert" className="text-xs text-red-300">
                  {fieldError}
                </p>
              ) : null}
            </label>
          );
        })}
      </div>

      {note ? <p className="mt-6 text-xs uppercase tracking-[0.16em] text-white/60">{note}</p> : null}

      {success ? (
        <div role="status" className="mt-6 flex items-start gap-3 border border-[color:rgba(225,187,98,0.2)] bg-[color:rgba(201,154,56,0.08)] p-4 text-sm text-[color:var(--hazel-ivory)]">
          <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[color:var(--hazel-soft-gold)]" strokeWidth={1.5} />
          <div>
            <p>{success}</p>
            <p className="mt-1 text-white/70">
              Hazel will follow up by phone or WhatsApp to confirm the next step.
            </p>
          </div>
        </div>
      ) : null}

      {error ? (
        <div role="alert" className="mt-6 border border-red-400/30 bg-red-500/10 p-4 text-sm text-red-100">{error}</div>
      ) : null}

      <p className="mt-6 text-xs text-white/60">
        <span aria-hidden="true" className="text-[color:var(--hazel-soft-gold)]">*</span> Required field
      </p>

      <div className="mt-6 flex flex-wrap items-center gap-4">
        <button type="submit" disabled={submitting} className="hazel-button-primary disabled:cursor-not-allowed disabled:opacity-60">
          {submitting ? <Loader2 className="h-4 w-4 animate-spin" strokeWidth={1.5} /> : null}
          {submitting ? "Sending..." : submitLabel}
        </button>
        <p className="text-xs uppercase tracking-[0.16em] text-white/60">
          Your details are used only for Hazel to respond to your request.
        </p>
      </div>
    </form>
  );
}
