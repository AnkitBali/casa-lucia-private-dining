import { defineArrayMember, defineField, defineType } from "sanity";

const img = (name: string, title: string) =>
  defineField({
    name,
    title,
    type: "image",
    options: { hotspot: true },
    fields: [defineField({ name: "alt", title: "Alt text", type: "string", validation: (r) => r.required() })],
  });

/**
 * One document holds the whole /private-dining page, so the SEO team edits
 * copy in one place. Field names mirror lib/content.ts (the fallback).
 * Business facts (address, phone, hours) stay in code on purpose: they also
 * feed the Restaurant schema and change rarely.
 */
export const privateDiningPage = defineType({
  name: "privateDiningPage",
  title: "Private dining page",
  type: "document",
  groups: [
    { name: "seo", title: "SEO" },
    { name: "hero", title: "Hero", default: true },
    { name: "spaces", title: "Spaces" },
    { name: "menus", title: "Set menus" },
    { name: "faqs", title: "FAQs" },
  ],
  fields: [
    defineField({
      name: "meta",
      title: "Search and social",
      type: "object",
      group: "seo",
      fields: [
        defineField({ name: "title", type: "string", validation: (r) => r.required().max(65) }),
        defineField({ name: "description", type: "text", rows: 3, validation: (r) => r.required().max(160) }),
      ],
    }),
    defineField({
      name: "hero",
      type: "object",
      group: "hero",
      fields: [
        defineField({ name: "eyebrow", type: "string" }),
        defineField({ name: "title", title: "Headline (H1)", type: "string", validation: (r) => r.required() }),
        defineField({ name: "titleAccent", title: "Headline, italic part", type: "string" }),
        defineField({ name: "lead", type: "text", rows: 3 }),
        defineField({ name: "cta", title: "Button text", type: "string" }),
        defineField({ name: "secondaryCta", title: "Second button text", type: "string" }),
        img("image", "Photo"),
        defineField({
          name: "stats",
          type: "array",
          validation: (r) => r.max(3),
          of: [
            defineArrayMember({
              type: "object",
              fields: [
                defineField({ name: "value", type: "string" }),
                defineField({ name: "label", type: "string" }),
              ],
              preview: { select: { title: "value", subtitle: "label" } },
            }),
          ],
        }),
      ],
    }),
    defineField({
      name: "intro",
      type: "object",
      group: "hero",
      fields: [
        defineField({ name: "kicker", type: "string" }),
        defineField({ name: "text", type: "text", rows: 4 }),
      ],
    }),
    defineField({
      name: "spaces",
      type: "array",
      group: "spaces",
      validation: (r) => r.length(3),
      of: [
        defineArrayMember({
          type: "object",
          name: "space",
          fields: [
            defineField({
              name: "id",
              title: "Form value",
              description: "Links the room to the enquiry form. Do not change.",
              type: "string",
              options: { list: ["cantina", "terrazza", "whole"] },
              readOnly: true,
            }),
            defineField({ name: "name", type: "string", validation: (r) => r.required() }),
            defineField({ name: "tagline", type: "string" }),
            defineField({ name: "seated", type: "number", validation: (r) => r.required().integer().min(1) }),
            defineField({ name: "standing", type: "number", validation: (r) => r.required().integer().min(1) }),
            defineField({ name: "notes", type: "string" }),
            defineField({ name: "description", type: "text", rows: 3 }),
            img("image", "Photo"),
          ],
          preview: { select: { title: "name", subtitle: "tagline", media: "image" } },
        }),
      ],
    }),
    defineField({
      name: "kitchen",
      title: "Kitchen band",
      type: "object",
      group: "spaces",
      fields: [
        img("image", "Photo"),
        defineField({
          name: "lines",
          description: 'Each line is "Plain part, italic part".',
          type: "array",
          of: [defineArrayMember({ type: "string" })],
        }),
      ],
    }),
    defineField({
      name: "setMenus",
      type: "array",
      group: "menus",
      of: [
        defineArrayMember({
          type: "object",
          fields: [
            defineField({ name: "name", type: "string", validation: (r) => r.required() }),
            defineField({ name: "label", type: "string" }),
            defineField({ name: "price", title: "Price per guest (AUD)", type: "number", validation: (r) => r.required().min(0) }),
            defineField({ name: "includes", type: "string" }),
            defineField({ name: "note", type: "string" }),
          ],
          preview: { select: { title: "name", subtitle: "includes" } },
        }),
      ],
    }),
    img("menusImage", "Photo beside the menus"),
    defineField({
      name: "pricing",
      type: "object",
      group: "menus",
      fields: [
        defineField({ name: "minSpendWeekend", title: "La Cantina minimum spend, Fri/Sat nights (AUD)", type: "number" }),
        defineField({ name: "minSpendOther", title: "La Cantina minimum spend, other times (AUD)", type: "number" }),
        defineField({ name: "depositPercent", title: "Deposit (%)", type: "number" }),
      ],
    }),
    defineField({
      name: "faqs",
      title: "FAQs",
      description: "Shown on the page and in the FAQPage schema.",
      type: "array",
      group: "faqs",
      of: [
        defineArrayMember({
          type: "object",
          fields: [
            defineField({ name: "question", type: "string", validation: (r) => r.required() }),
            defineField({ name: "answer", type: "text", rows: 3, validation: (r) => r.required() }),
          ],
          preview: { select: { title: "question", subtitle: "answer" } },
        }),
      ],
    }),
    defineField({
      name: "goodToKnow",
      title: "Good to know (icon tiles)",
      type: "array",
      group: "faqs",
      validation: (r) => r.max(4),
      of: [
        defineArrayMember({
          type: "object",
          fields: [
            defineField({ name: "icon", type: "string", options: { list: ["kids", "parking", "access", "cake"] } }),
            defineField({ name: "title", type: "string" }),
            defineField({ name: "text", type: "string" }),
          ],
          preview: { select: { title: "title", subtitle: "text" } },
        }),
      ],
    }),
    img("enquiryImage", "Photo in the enquiry section"),
  ],
  preview: { prepare: () => ({ title: "Private dining page" }) },
});
