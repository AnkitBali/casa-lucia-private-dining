import { permanentRedirect } from "next/navigation";

// The landing page lives at /private-dining; send "/" there with a permanent (308) redirect.
export default function Home() {
  permanentRedirect("/private-dining");
}
