"use client";

import { defineConfig } from "sanity";
import { structureTool } from "sanity/structure";
import { dataset, projectId } from "./sanity/env";
import { schemaTypes } from "./sanity/schemaTypes";
import { structure } from "./sanity/structure";

export default defineConfig({
  name: "casa-lucia",
  title: "Casa Lucia",
  basePath: "/studio",
  projectId,
  dataset,
  schema: {
    types: schemaTypes,
    // Singleton: hide "create new" for the page type
    templates: (templates) => templates.filter((t) => t.schemaType !== "privateDiningPage"),
  },
  document: {
    actions: (actions, { schemaType }) =>
      schemaType === "privateDiningPage"
        ? actions.filter((a) => !["duplicate", "delete", "unpublish"].includes(a.action ?? ""))
        : actions,
  },
  plugins: [structureTool({ structure })],
});
