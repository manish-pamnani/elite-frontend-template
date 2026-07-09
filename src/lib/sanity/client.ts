import { createClient } from "next-sanity";

import { clientEnv } from "@/lib/env";

export const sanityClient = createClient({
  projectId: clientEnv.NEXT_PUBLIC_SANITY_PROJECT_ID,
  dataset: clientEnv.NEXT_PUBLIC_SANITY_DATASET,
  apiVersion: clientEnv.NEXT_PUBLIC_SANITY_API_VERSION,
  // Serve the CDN in production for cheap, cached reads; bypass it in
  // development so content edits in Studio show up immediately.
  useCdn: process.env.NODE_ENV === "production",
  perspective: "published",
});
