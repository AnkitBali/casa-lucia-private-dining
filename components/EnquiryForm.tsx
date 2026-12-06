"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { submitEnquiry, type EnquiryState } from "@/app/private-dining/actions";
import { form as copy } from "@/lib/content";
import {
  spaceOptions,
  type SpaceInfo,
  type EnquiryErrors,
  type EnquiryValues,
  emptyValues,
  todaySydney,
  validateEnquiry,
} from "@/lib/validation";

declare global {
  interface Window {
    dataLayer?: Record<string, unknown>[];
  }
}

// "use server" files may only export async functions, so initial state lives here.
const initialState: EnquiryState = { status: "idle", values: emptyValues, errors: {} };

const field =
  "mt-1.5 block w-full min-h-12 rounded-sm border border-ink/35 bg-white px-3 py-2 text-base text-charcoal focus:border-terracotta dark:bg-surface-2 dark:text-ink";

function Field({
  id,
  label,
  error,
  children,
}: {
  id: string;
  label: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label htmlFor={id} className="block text-sm font-semibold">
        {label}
      </label>
      {children}
      {error && (
        <p id={`${id}-error`} className="mt-1 text-sm font-medium text-red-800 dark:text-red-300">
          {error}
        </p>
      )}
    </div>
  );
}

export default function EnquiryForm({ spaces }: { spaces: SpaceInfo[] }) {
  const [state, action, pending] = useActionState(submitEnquiry, initialState);
  const [clientErrors, setClientErrors] = useState<EnquiryErrors>({});
  const formRef = useRef<HTMLFormElement>(null);
  const successRef = useRef<HTMLDivElement>(null);
  const tracked = useRef<unknown>(null);
  // Set after mount: a static page must not bake the build date into the HTML.
  const dateRef = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (dateRef.current) dateRef.current.min = todaySydney();
  }, []);

  const errors = { ...state.errors, ...clientErrors };
  const values: EnquiryValues = state.values;

  // Fire generate_lead once per successful submit.
  useEffect(() => {
    if (state.status !== "success" || tracked.current === state) return;
    tracked.current = state;
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push({
      event: "generate_lead",
      space: state.space,
      guests: state.guests,
    });
    successRef.current?.focus();
  }, [state]);

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    const fd = new FormData(e.currentTarget);
    const get = (k: string) => String(fd.get(k) ?? "").trim();
    const v: EnquiryValues = {
      name: get("name"),
      email: get("email"),
      phone: get("phone"),
      date: get("date"),
      guests: get("guests"),
      space: get("space"),
      occasion: get("occasion"),
      message: get("message"),
    };
    const found = validateEnquiry(v, spaces);
    setClientErrors(found);
    if (Object.keys(found).length > 0) {
      e.preventDefault();
      // Move focus to the first invalid field.
      const first = Object.keys(found)[0];
      (e.currentTarget.elements.namedItem(first) as HTMLElement | null)?.focus();
    }
  }

  if (state.status === "success") {
    return (
      <div
        ref={successRef}
        tabIndex={-1}
        role="status"
        className="rounded-sm bg-surface p-8 text-ink shadow-xl outline-none md:p-10"
      >
        <h3 className="font-serif text-2xl font-semibold">Thank you. Your enquiry is in.</h3>
        <p className="mt-3 text-lg">
          The events team will reply within 1 business day. If it is urgent, call us on{" "}
          <a className="font-semibold underline" href="tel:+61255501840">
            (02) 5550 1840
          </a>
          .
        </p>
      </div>
    );
  }

  const invalid = (k: keyof EnquiryValues) => (errors[k] ? true : undefined);
  const described = (k: keyof EnquiryValues) => (errors[k] ? `${k}-error` : undefined);

  return (
    <form
      ref={formRef}
      action={action}
      onSubmit={onSubmit}
      noValidate
      className="space-y-5 rounded-sm bg-surface p-6 text-ink shadow-xl md:p-10"
    >
      <h3 className="font-serif text-2xl font-medium md:text-3xl">{copy.heading}</h3>

      {/* Honeypot, hidden from people and assistive tech */}
      <div aria-hidden="true" className="absolute -left-[9999px]">
        <label>
          Leave this empty
          <input type="text" name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      <Field id="name" label="Full name" error={errors.name}>
        <input id="name" name="name" type="text" autoComplete="name" required
          defaultValue={values.name} aria-invalid={invalid("name")} aria-describedby={described("name")} className={field} />
      </Field>

      <div className="grid gap-5 sm:grid-cols-2">
        <Field id="email" label="Email" error={errors.email}>
          <input id="email" name="email" type="email" autoComplete="email" inputMode="email" required
            defaultValue={values.email} aria-invalid={invalid("email")} aria-describedby={described("email")} className={field} />
        </Field>
        <Field id="phone" label="Phone" error={errors.phone}>
          <input id="phone" name="phone" type="tel" autoComplete="tel" inputMode="tel" required
            defaultValue={values.phone} aria-invalid={invalid("phone")} aria-describedby={described("phone")} className={field} />
        </Field>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <Field id="date" label="Preferred date" error={errors.date}>
          <input ref={dateRef} id="date" name="date" type="date" required
            defaultValue={values.date} aria-invalid={invalid("date")} aria-describedby={described("date")} className={field} />
        </Field>
        <Field id="guests" label="Number of guests" error={errors.guests}>
          <input id="guests" name="guests" type="number" inputMode="numeric" min={1} max={120} required
            defaultValue={values.guests} aria-invalid={invalid("guests")} aria-describedby={described("guests")} className={field} />
        </Field>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <Field id="space" label="Space" error={errors.space}>
          <select id="space" name="space" required defaultValue={values.space}
            aria-invalid={invalid("space")} aria-describedby={described("space")} className={field}>
            <option value="" disabled>Choose a space</option>
            {spaceOptions(spaces).map((o) => (
              <option key={o.value} value={o.value}>{o.label}</option>
            ))}
          </select>
        </Field>
        <Field id="occasion" label="Occasion" error={errors.occasion}>
          <select id="occasion" name="occasion" required defaultValue={values.occasion}
            aria-invalid={invalid("occasion")} aria-describedby={described("occasion")} className={field}>
            <option value="" disabled>Choose an occasion</option>
            {copy.occasions.map((o) => (
              <option key={o} value={o}>{o}</option>
            ))}
          </select>
        </Field>
      </div>

      <Field id="message" label="Message (optional)" error={errors.message}>
        <textarea id="message" name="message" rows={4} maxLength={1000}
          defaultValue={values.message} aria-invalid={invalid("message")} aria-describedby={described("message")} className={field} />
      </Field>

      <button
        type="submit"
        disabled={pending}
        className="min-h-12 w-full rounded-full bg-charcoal px-6 py-3 text-base font-semibold text-cream hover:bg-terracotta-dark disabled:opacity-60 dark:bg-terracotta-dark dark:hover:bg-terracotta"
      >
        {pending ? "Sending…" : "Send enquiry"}
      </button>
      {state.status === "error" && Object.keys(clientErrors).length === 0 && (
        <p role="alert" className="text-sm font-medium text-red-800 dark:text-red-300">
          {state.message ?? "Please fix the highlighted fields and try again."}
        </p>
      )}
    </form>
  );
}
