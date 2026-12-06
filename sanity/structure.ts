import type { StructureResolver } from "sanity/structure";

// A single, fixed document: editors open "Private dining page" and edit it.
export const structure: StructureResolver = (S) =>
  S.list()
    .title("Casa Lucia")
    .items([
      S.listItem()
        .title("Private dining page")
        .id("privateDiningPage")
        .child(S.document().schemaType("privateDiningPage").documentId("privateDiningPage")),
    ]);
