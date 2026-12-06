import "server-only";
import { createClient } from "next-sanity";
import { apiVersion, dataset, projectId } from "@/sanity/env";
import type { Field, Section } from "./adminSections";

/** The one document that holds the /private-dining copy. */
export const DOC_ID = "privateDiningPage";

type Obj = Record<string, unknown>;

// Server-only client with write access. The token never reaches the browser.
export const writeClient = () => {
  const token = process.env.SANITY_WRITE_TOKEN;
  if (!projectId || !token) throw new Error("Sanity is not configured (NEXT_PUBLIC_SANITY_PROJECT_ID / SANITY_WRITE_TOKEN).");
  return createClient({ projectId, dataset, apiVersion, token, useCdn: false, perspective: "published" });
};

export async function loadDoc(): Promise<Obj & { _updatedAt?: string }> {
  return (await writeClient().fetch<Obj | null>(`*[_id == $id][0]`, { id: DOC_ID })) ?? {};
}

const isObj = (v: unknown): v is Obj => typeof v === "object" && v !== null && !Array.isArray(v);
const key = () => Math.random().toString(36).slice(2, 10);

export type FieldErrors = Record<string, string>;

/**
 * Turns what the browser sent into a clean Sanity value, field by field.
 * Unknown keys are dropped, types are coerced, limits are checked.
 * `path` is the dotted path used for error messages and file uploads.
 */
function clean(field: Field, raw: unknown, path: string, errors: FieldErrors): unknown {
  switch (field.kind) {
    case "text": {
      const v = typeof raw === "string" ? raw.trim() : "";
      if (!v && !field.optional) errors[path] = "Please fill this in.";
      else if (field.max && v.length > field.max * 1.5) errors[path] = `Too long: keep it under ${field.max} characters.`;
      return v || undefined;
    }
    case "number": {
      const n = typeof raw === "number" ? raw : Number(String(raw ?? "").replace(/[^\d.]/g, ""));
      if (!Number.isFinite(n) || String(raw ?? "") === "") {
        errors[path] = "Please enter a number.";
        return undefined;
      }
      return n;
    }
    case "select": {
      const v = String(raw ?? "");
      if (!field.options.some((o) => o.value === v)) errors[path] = "Please choose an option.";
      return v;
    }
    case "lines": {
      const lines = (Array.isArray(raw) ? raw : []).map((l) => String(l).trim()).filter(Boolean);
      if (!lines.length) errors[path] = "Add at least one line.";
      return lines;
    }
    case "image": {
      const img = isObj(raw) ? raw : {};
      const ref = isObj(img.asset) ? String(img.asset._ref ?? "") : "";
      const alt = typeof img.alt === "string" ? img.alt.trim() : "";
      if (!alt) errors[`${path}.alt`] = "Describe the photo (used by screen readers and Google).";
      return ref ? { _type: "image", asset: { _type: "reference", _ref: ref }, alt } : { _type: "image", alt };
    }
    case "group": {
      const src = isObj(raw) ? raw : {};
      const out: Obj = {};
      for (const f of field.fields) out[f.name] = clean(f, src[f.name], `${path}.${f.name}`, errors);
      return out;
    }
    case "list": {
      const items = Array.isArray(raw) ? raw.filter(isObj) : [];
      if (!items.length) errors[path] = "Add at least one.";
      if (field.max && items.length > field.max) errors[path] = `No more than ${field.max}.`;
      return items.slice(0, field.max ?? items.length).map((item, i) => {
        // Keep Sanity's bookkeeping keys, and fixed ids (rooms are matched by id on the page).
        const out: Obj = { _key: typeof item._key === "string" && item._key ? item._key : key() };
        if (typeof item._type === "string") out._type = item._type;
        if (typeof item.id === "string") out.id = item.id;
        for (const f of field.fields) out[f.name] = clean(f, item[f.name], `${path}.${i}.${f.name}`, errors);
        return out;
      });
    }
  }
}

/** Set a value at a dotted path ("spaces.1.image"), creating objects on the way. */
function setAt(target: Obj, path: string, value: unknown) {
  const parts = path.split(".");
  let node: Obj | unknown[] = target;
  for (const p of parts.slice(0, -1)) {
    const next = (node as Obj)[p];
    if (!isObj(next) && !Array.isArray(next)) (node as Obj)[p] = {};
    node = (node as Obj)[p] as Obj;
  }
  (node as Obj)[parts.at(-1)!] = value;
}
const getAt = (target: Obj, path: string) =>
  path.split(".").reduce<unknown>((n, p) => (isObj(n) || Array.isArray(n) ? (n as Obj)[p] : undefined), target);

/**
 * Validate a section's values, upload any new photos, and write the section to Sanity.
 * Returns field errors instead of saving when something is missing.
 */
export async function saveSection(section: Section, data: Obj, files: Map<string, File>) {
  const errors: FieldErrors = {};
  const values: Obj = {};
  for (const f of section.fields) values[f.name] = clean(f, data[f.name], f.name, errors);

  // A newly chosen photo satisfies "needs a photo"; its alt text is still required.
  for (const path of files.keys()) delete errors[path];
  if (Object.keys(errors).length) return { ok: false as const, errors };

  const client = writeClient();
  for (const [path, file] of files) {
    const asset = await client.assets.upload("image", file, { filename: file.name, contentType: file.type });
    const current = getAt(values, path);
    setAt(values, path, { ...(isObj(current) ? current : {}), _type: "image", asset: { _type: "reference", _ref: asset._id } });
  }

  // Strip undefined so optional fields that were cleared are removed, not stored as null.
  const json = JSON.parse(JSON.stringify(values)) as Obj;
  const unset = Object.keys(values).filter((k) => json[k] === undefined);
  let patch = client.patch(DOC_ID).set(json);
  if (unset.length) patch = patch.unset(unset);
  await client.createIfNotExists({ _id: DOC_ID, _type: DOC_ID });
  const doc = await patch.commit();
  return { ok: true as const, updatedAt: doc._updatedAt as string, values: json };
}
