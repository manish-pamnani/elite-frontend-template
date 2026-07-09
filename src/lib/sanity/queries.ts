import { z } from "zod";

/** Example content model — replace with your actual Sanity schema types. */
export const postSchema = z.object({
  _id: z.string(),
  title: z.string(),
  slug: z.string(),
  excerpt: z.string().default(""),
  publishedAt: z.string(),
  coverImage: z.unknown().nullable(),
});

export const postListSchema = z.array(postSchema);

export type Post = z.infer<typeof postSchema>;

export const POSTS_QUERY = /* groq */ `
  *[_type == "post"] | order(publishedAt desc) {
    _id,
    title,
    "slug": slug.current,
    excerpt,
    publishedAt,
    coverImage
  }
`;

export const POST_BY_SLUG_QUERY = /* groq */ `
  *[_type == "post" && slug.current == $slug][0] {
    _id,
    title,
    "slug": slug.current,
    excerpt,
    publishedAt,
    coverImage
  }
`;
