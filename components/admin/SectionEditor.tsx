"use client";

import { useEffect, useId, useMemo, useState, useTransition } from "react";
import { save, type SaveState } from "@/app/admin/actions";
import { findSection, imageUrl, type Field } from "@/lib/adminSections";

type Obj = Record<string, unknown>;
// A photo picked but not saved yet rides along inside the value, so it follows its item when lists are reordered.
type ImageValue = { _type?: string; asset?: { _ref?: string }; alt?: string; _file?: File; _preview?: string };

const isObj = (v: unknown): v is Obj => typeof v === "object" && v !== null && !Array.isArray(v);
const newKey = () => Math.random().toString(36).slice(2, 10);

function emptyValue(f: Field): unknown {
  switch (f.kind) {
    case "text":
      return "";
    case "number":
      return "";
    case "select":
      return f.options[0]?.value ?? "";
    case "image":
      return { _type: "image", alt: "" };
    case "lines":
      return [];
    case "group":
      return Object.fromEntries(f.fields.map((c) => [c.name, emptyValue(c)]));
    case "list":
      return [];
  }
}

/** Pull pending photos out as "file:<path>" entries, and strip them from the JSON. */
function extractFiles(value: unknown, path: string, out: [string, File][]): unknown {
  if (Array.isArray(value)) return value.map((v, i) => extractFiles(v, `${path}.${i}`, out));
  if (!isObj(value)) return value;
  const copy: Obj = {};
  for (const [k, v] of Object.entries(value)) {
    if (k === "_file") {
      if (v instanceof File) out.push([path, v]);
      continue;
    }
    if (k === "_preview") continue;
    copy[k] = extractFiles(v, path ? `${path}.${k}` : k, out);
  }
  return copy;
}

const inputCls =
  "mt-1.5 block w-full rounded-lg border border-ink/20 bg-surface px-3.5 py-2.5 text-base text-ink outline-none transition focus:border-terracotta focus:ring-2 focus:ring-terracotta/25 dark:bg-surface-2";

export default function SectionEditor({ slug, initial }: { slug: string; initial: Obj }) {
  const section = useMemo(() => findSection(slug)!, [slug]);
  const [values, setValues] = useState<Obj>(initial);
  const [dirty, setDirty] = useState(false);
  const [state, setState] = useState<SaveState>({ status: "idle" });
  const [pending, startTransition] = useTransition();
  const errors = state.status === "error" ? (state.errors ?? {}) : {};

  // Warn before leaving with unsaved changes.
  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  const update = (name: string, value: unknown) => {
    setValues((v) => ({ ...v, [name]: value }));
    setDirty(true);
    if (state.status === "saved") setState({ status: "idle" });
  };

  const onSave = () =>
    startTransition(async () => {
      const files: [string, File][] = [];
      const data = extractFiles(values, "", files);
      const fd = new FormData();
      fd.set("data", JSON.stringify(data));
      for (const [path, file] of files) fd.set(`file:${path}`, file);
      const result = await save(slug, fd);
      setState(result);
      if (result.status === "saved") {
        setValues(result.values);
        setDirty(false);
      } else if (result.status === "error" && result.errors) {
        // Bring the first problem into view.
        requestAnimationFrame(() => document.querySelector("[data-invalid=true]")?.scrollIntoView({ behavior: "smooth", block: "center" }));
      }
    });

  const savedAt =
    state.status === "saved"
      ? new Intl.DateTimeFormat("en-AU", { timeStyle: "short", timeZone: "Australia/Sydney" }).format(new Date(state.at))
      : null;

  return (
    <form
      className="mt-8 pb-28"
      onSubmit={(e) => {
        e.preventDefault();
        onSave();
      }}
    >
      <div className="space-y-6">
        {section.fields.map((f) => (
          <FieldView key={f.name} field={f} path={f.name} value={values[f.name]} errors={errors} onChange={(v) => update(f.name, v)} top />
        ))}
      </div>

      {/* Save bar */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-ink/10 bg-surface/95 backdrop-blur md:left-[17rem]">
        <div className="mx-auto flex max-w-3xl items-center justify-between gap-4 px-5 py-3.5 md:px-0">
          <p role="status" aria-live="polite" className="min-w-0 text-sm">
            {pending ? (
              <span className="text-ink/75">Saving…</span>
            ) : state.status === "error" ? (
              <span className="font-medium text-terracotta-dark dark:text-accent">{state.message}</span>
            ) : savedAt ? (
              <span className="text-olive-dark dark:text-accent-2">
                Saved at {savedAt}. Live in a few seconds.{" "}
                <a href="/private-dining" target="_blank" rel="noreferrer" className="font-medium underline underline-offset-2">
                  View ↗
                </a>
              </span>
            ) : dirty ? (
              <span className="text-ink/75">You have unsaved changes.</span>
            ) : (
              <span className="text-ink/60">No changes yet.</span>
            )}
          </p>
          <button
            type="submit"
            disabled={pending || !dirty}
            className="shrink-0 rounded-full bg-terracotta-dark px-6 py-2.5 font-medium text-cream transition hover:bg-charcoal disabled:cursor-not-allowed disabled:opacity-50 dark:hover:bg-terracotta"
          >
            {pending ? "Saving…" : "Save changes"}
          </button>
        </div>
      </div>
    </form>
  );
}

type ViewProps = {
  field: Field;
  path: string;
  value: unknown;
  errors: Record<string, string>;
  onChange: (v: unknown) => void;
  top?: boolean;
};

function FieldError({ msg, id }: { msg?: string; id: string }) {
  return msg ? (
    <p id={id} className="mt-1.5 text-sm font-medium text-terracotta-dark dark:text-accent">
      {msg}
    </p>
  ) : null;
}

function FieldView({ field, path, value, errors, onChange, top }: ViewProps) {
  const id = useId();
  const err = errors[path];
  const card = top && field.kind !== "list" && field.kind !== "group" ? "rounded-2xl bg-surface p-5 ring-1 ring-ink/10 md:p-6" : "";

  switch (field.kind) {
    case "text": {
      const v = typeof value === "string" ? value : "";
      const over = field.max !== undefined && v.length > field.max;
      const Tag = field.multiline ? "textarea" : "input";
      return (
        <div className={card} data-invalid={!!err}>
          <div className="flex items-baseline justify-between gap-3">
            <label htmlFor={id} className="text-sm font-medium">
              {field.label}
              {field.optional && <span className="font-normal text-ink/60"> (optional)</span>}
            </label>
            {field.max && (
              <span className={`text-xs tabular-nums ${over ? "font-medium text-terracotta-dark dark:text-accent" : "text-ink/55"}`}>
                {v.length}/{field.max}
              </span>
            )}
          </div>
          <Tag
            id={id}
            value={v}
            rows={field.multiline ? 4 : undefined}
            aria-invalid={!!err}
            aria-describedby={err ? `${id}-err` : undefined}
            onChange={(e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => onChange(e.target.value)}
            className={`${inputCls} ${field.multiline ? "resize-y leading-relaxed" : ""}`}
          />
          {field.hint && <p className="mt-1.5 text-sm text-ink/65">{field.hint}</p>}
          <FieldError msg={err} id={`${id}-err`} />
        </div>
      );
    }

    case "number":
      return (
        <div className={card} data-invalid={!!err}>
          <label htmlFor={id} className="text-sm font-medium">
            {field.label}
          </label>
          <div className="relative mt-1.5 max-w-xs">
            {field.prefix && <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink/60">{field.prefix}</span>}
            <input
              id={id}
              type="number"
              inputMode="numeric"
              min={0}
              value={value === null || value === undefined ? "" : String(value)}
              aria-invalid={!!err}
              onChange={(e) => onChange(e.target.value === "" ? "" : Number(e.target.value))}
              className={`${inputCls} mt-0 ${field.prefix ? "pl-11" : ""} ${field.suffix ? "pr-10" : ""}`}
            />
            {field.suffix && <span className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-ink/60">{field.suffix}</span>}
          </div>
          {field.hint && <p className="mt-1.5 text-sm text-ink/65">{field.hint}</p>}
          <FieldError msg={err} id={`${id}-err`} />
        </div>
      );

    case "select":
      return (
        <div className={card} data-invalid={!!err}>
          <label htmlFor={id} className="text-sm font-medium">
            {field.label}
          </label>
          <select id={id} value={String(value ?? "")} onChange={(e) => onChange(e.target.value)} className={`${inputCls} max-w-xs`}>
            {field.options.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
          <FieldError msg={err} id={`${id}-err`} />
        </div>
      );

    case "lines": {
      const lines = Array.isArray(value) ? (value as string[]) : [];
      return (
        <div className={card} data-invalid={!!err}>
          <label htmlFor={id} className="text-sm font-medium">
            {field.label}
          </label>
          <textarea id={id} rows={4} value={lines.join("\n")} onChange={(e) => onChange(e.target.value.split("\n"))} className={`${inputCls} leading-relaxed`} />
          {field.hint && <p className="mt-1.5 text-sm text-ink/65">{field.hint}</p>}
          <FieldError msg={err} id={`${id}-err`} />
        </div>
      );
    }

    case "image":
      return <ImageField field={field} path={path} value={(isObj(value) ? value : {}) as ImageValue} errors={errors} onChange={onChange} card={card} />;

    case "group": {
      const v = isObj(value) ? value : {};
      return (
        <fieldset className={top ? "rounded-2xl bg-surface p-5 ring-1 ring-ink/10 md:p-6" : ""}>
          {field.label && <legend className="float-left mb-4 w-full font-serif text-2xl font-medium">{field.label}</legend>}
          <div className="clear-both space-y-5">
            {field.fields.map((f) => (
              <FieldView
                key={f.name}
                field={f}
                path={`${path}.${f.name}`}
                value={v[f.name]}
                errors={errors}
                onChange={(nv) => onChange({ ...v, [f.name]: nv })}
              />
            ))}
          </div>
        </fieldset>
      );
    }

    case "list": {
      const items = (Array.isArray(value) ? value : []).filter(isObj);
      const setItem = (i: number, item: Obj) => onChange(items.map((it, j) => (j === i ? item : it)));
      const move = (i: number, d: -1 | 1) => {
        const next = [...items];
        [next[i], next[i + d]] = [next[i + d], next[i]];
        onChange(next);
      };
      const canAdd = !field.fixed && (field.max === undefined || items.length < field.max);
      return (
        <section aria-label={field.label} data-invalid={!!err} className={top ? "" : "rounded-xl bg-surface-2/60 p-4 ring-1 ring-ink/10"}>
          {!top && <h3 className="mb-3 text-sm font-medium">{field.label}</h3>}
          <ol className="space-y-4">
            {items.map((item, i) => {
              const title = field.itemTitle ? String(item[field.itemTitle] ?? "").trim() : "";
              return (
                <li key={String(item._key ?? i)} className="rounded-2xl bg-surface ring-1 ring-ink/10">
                  <div className="flex items-center justify-between gap-3 border-b border-ink/10 px-5 py-3">
                    <p className="min-w-0 truncate">
                      <span className="text-xs font-medium uppercase tracking-widest text-accent">
                        {field.itemLabel} {i + 1}
                      </span>
                      {title && <span className="ml-2 font-serif text-lg">{title}</span>}
                    </p>
                    {!field.fixed && (
                      <div className="flex shrink-0 items-center gap-1">
                        <IconBtn label={`Move ${field.itemLabel.toLowerCase()} ${i + 1} up`} disabled={i === 0} onClick={() => move(i, -1)}>
                          ↑
                        </IconBtn>
                        <IconBtn label={`Move ${field.itemLabel.toLowerCase()} ${i + 1} down`} disabled={i === items.length - 1} onClick={() => move(i, 1)}>
                          ↓
                        </IconBtn>
                        <IconBtn
                          label={`Remove ${field.itemLabel.toLowerCase()} ${i + 1}`}
                          onClick={() => {
                            if (confirm(`Remove ${field.itemLabel.toLowerCase()} ${i + 1}${title ? ` (“${title}”)` : ""}?`)) onChange(items.filter((_, j) => j !== i));
                          }}
                        >
                          ✕
                        </IconBtn>
                      </div>
                    )}
                  </div>
                  <div className="space-y-5 p-5">
                    {field.fields.map((f) => (
                      <FieldView
                        key={f.name}
                        field={f}
                        path={`${path}.${i}.${f.name}`}
                        value={item[f.name]}
                        errors={errors}
                        onChange={(nv) => setItem(i, { ...item, [f.name]: nv })}
                      />
                    ))}
                  </div>
                </li>
              );
            })}
          </ol>
          <FieldError msg={err} id={`${id}-err`} />
          {canAdd && (
            <button
              type="button"
              onClick={() => onChange([...items, { _key: newKey(), ...(emptyValue({ kind: "group", name: "", fields: field.fields }) as Obj) }])}
              className="mt-4 w-full rounded-2xl border-2 border-dashed border-ink/20 px-5 py-4 font-medium text-accent transition hover:border-accent hover:bg-surface"
            >
              + Add {field.itemLabel.toLowerCase()}
            </button>
          )}
        </section>
      );
    }
  }
}

function IconBtn({ label, children, ...rest }: { label: string; children: React.ReactNode; disabled?: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      {...rest}
      className="grid size-8 place-items-center rounded-full text-ink/70 transition hover:bg-surface-2 hover:text-ink disabled:opacity-30"
    >
      {children}
    </button>
  );
}

function ImageField({ field, path, value, errors, onChange, card }: { field: Extract<Field, { kind: "image" }>; path: string; value: ImageValue; errors: Record<string, string>; onChange: (v: unknown) => void; card: string }) {
  const id = useId();
  const [tooBig, setTooBig] = useState(false);
  const src = value._preview ?? imageUrl(value.asset?._ref);
  const altErr = errors[`${path}.alt`];

  return (
    <div className={card} data-invalid={!!altErr}>
      <p className="text-sm font-medium">{field.label}</p>
      <div className="mt-2 grid gap-4 sm:grid-cols-[14rem_1fr]">
        <div className="relative aspect-[4/3] overflow-hidden rounded-xl bg-surface-2 ring-1 ring-ink/10">
          {src ? (
            // eslint-disable-next-line @next/next/no-img-element -- admin preview, may be a local blob: URL
            <img src={src} alt="" className="size-full object-cover" />
          ) : (
            <span className="grid size-full place-items-center text-sm text-ink/60">No photo yet</span>
          )}
          {value._file && <span className="absolute left-2 top-2 rounded-full bg-charcoal/85 px-2.5 py-1 text-xs text-cream">New, not saved</span>}
        </div>
        <div className="min-w-0">
          <label className="inline-flex cursor-pointer items-center rounded-full border border-ink/25 px-4 py-2 text-sm font-medium transition hover:border-accent hover:text-accent focus-within:ring-2 focus-within:ring-terracotta/40">
            {src ? "Replace photo" : "Choose a photo"}
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className="sr-only"
              onChange={(e) => {
                const file = e.target.files?.[0];
                e.target.value = "";
                if (!file) return;
                if (file.size > 4 * 1024 * 1024) return setTooBig(true);
                setTooBig(false);
                if (value._preview) URL.revokeObjectURL(value._preview);
                onChange({ ...value, _file: file, _preview: URL.createObjectURL(file) });
              }}
            />
          </label>
          {field.hint && <p className="mt-2 text-sm text-ink/65">{field.hint}</p>}
          {tooBig && <p className="mt-2 text-sm font-medium text-terracotta-dark dark:text-accent">That photo is over 4 MB. Please choose a smaller one.</p>}
          <label htmlFor={id} className="mt-4 block text-sm font-medium">
            Photo description
          </label>
          <input
            id={id}
            value={value.alt ?? ""}
            onChange={(e) => onChange({ ...value, alt: e.target.value })}
            aria-invalid={!!altErr}
            placeholder="e.g. A long candlelit table set for a party"
            className={inputCls}
          />
          <p className="mt-1.5 text-sm text-ink/65">Read aloud by screen readers and used by Google.</p>
          <FieldError msg={altErr} id={`${id}-err`} />
        </div>
      </div>
    </div>
  );
}
