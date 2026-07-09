import { z } from "zod";

/** Shape of an authenticated user as tracked in the Zustand auth store. */
export const authUserSchema = z.object({
  uid: z.string(),
  email: z.string().email().nullable(),
  displayName: z.string().nullable(),
  photoURL: z.string().url().nullable(),
  emailVerified: z.boolean(),
});

export type AuthUser = z.infer<typeof authUserSchema>;

/** Firestore-persisted user profile document, distinct from the Auth record. */
export const userProfileSchema = z.object({
  uid: z.string(),
  displayName: z.string().min(1),
  email: z.string().email(),
  bio: z.string().max(280).default(""),
  createdAt: z.number(),
  updatedAt: z.number(),
});

export type UserProfile = z.infer<typeof userProfileSchema>;
