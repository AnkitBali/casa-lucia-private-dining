import AutoSignInStudio from "@/components/AutoSignInStudio";
import { sanityEnabled } from "@/sanity/env";

// Sanity Studio at /studio. Its JavaScript only loads on this route,
// so it adds nothing to /private-dining.
export const dynamic = "force-static";
export { metadata, viewport } from "next-sanity/studio";

export default function StudioPage() {
  if (!sanityEnabled) {
    // No project connected yet: explain instead of crashing.
    return (
      <main style={{ fontFamily: "system-ui, sans-serif", maxWidth: 560, margin: "15vh auto", padding: 24, lineHeight: 1.6 }}>
        <h1 style={{ fontSize: 24 }}>Sanity Studio is not connected yet</h1>
        <p>
          Set <code>NEXT_PUBLIC_SANITY_PROJECT_ID</code> and <code>NEXT_PUBLIC_SANITY_DATASET</code>, then redeploy.
          Until then, the page reads its copy from <code>lib/content.ts</code>. See the README for setup.
        </p>
      </main>
    );
  }
  // Behind the admin login (proxy.ts); signs Studio in with the site's editor token.
  return <AutoSignInStudio />;
}
