import type { z } from "zod";

import { sanityClient } from "@/lib/sanity/client";

interface SanityFetchOptions<TSchema extends z.ZodType> {
  query: string;
  params?: Record<string, string | number | boolean>;
  schema: TSchema;
  /** Cache tags for on-demand revalidation via revalidateTag(). */
  tags?: string[];
  /** Seconds before Next.js revalidates this fetch in the background. */
  revalidateSeconds?: number | false;
}

/**
 * Schema-validated fetch for Sanity content, intended for use inside
 * Server Components. Threads Next.js's fetch cache options (tags +
 * time-based revalidation) through to the underlying request so content
 * can be statically cached and revalidated on demand from a webhook.
 */
export async function sanityFetch<TSchema extends z.ZodType>({
  query,
  params = {},
  schema,
  tags = [],
  revalidateSeconds = 60,
}: SanityFetchOptions<TSchema>): Promise<z.infer<TSchema>> {
  const result = await sanityClient.fetch(query, params, {
    next: {
      revalidate: revalidateSeconds,
      tags,
    },
  });

  return schema.parse(result);
}
