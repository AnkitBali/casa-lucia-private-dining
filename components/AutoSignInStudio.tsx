"use client";

import { NextStudio } from "next-sanity/studio";
import { useEffect, useState } from "react";
import config from "@/sanity.config";
import { projectId } from "@/sanity/env";

/**
 * Signs the Studio in with the site's editor token, so an admin who passed /studio/login
 * goes straight in without a separate Sanity login. Studio reads its token from this
 * localStorage key (value shape `{token}`), so it is written before Studio mounts.
 * If the token can't be fetched, Studio falls back to its normal Sanity login.
 */
export default function AutoSignInStudio() {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch("/studio/token", { cache: "no-store" });
        const { token } = (await res.json()) as { token: string | null };
        if (token) localStorage.setItem(`__studio_auth_token_${projectId}`, JSON.stringify({ token }));
      } catch {
        /* fall back to Sanity's own login */
      }
      if (!cancelled) setReady(true);
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  if (!ready) {
    return (
      <div style={{ display: "grid", placeItems: "center", height: "100dvh", fontFamily: "system-ui, sans-serif", color: "#666" }}>
        Opening the studio…
      </div>
    );
  }
  return <NextStudio config={config} />;
}
