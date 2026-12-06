import { NextStudio } from "next-sanity/studio";
import config from "@/sanity.config";

// Sanity Studio at /studio. Its JavaScript only loads on this route,
// so it adds nothing to /private-dining.
export const dynamic = "force-static";
export { metadata, viewport } from "next-sanity/studio";

export default function StudioPage() {
  return <NextStudio config={config} />;
}
