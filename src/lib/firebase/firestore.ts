import {
  collection,
  doc,
  deleteDoc,
  getDoc,
  getDocs,
  query,
  setDoc,
  updateDoc,
  type QueryConstraint,
  type WithFieldValue,
  type DocumentData,
} from "firebase/firestore";
import type { z } from "zod";

import { firestore } from "@/lib/firebase/client";

/**
 * Generic, schema-validated Firestore CRUD wrapper. Every read is parsed
 * through the given Zod schema so malformed or partially-migrated
 * documents fail loudly instead of silently propagating `any`-shaped data.
 */
export function createFirestoreCollection<TSchema extends z.ZodType>(
  collectionPath: string,
  schema: TSchema,
) {
  type TData = z.infer<TSchema>;

  const collectionRef = collection(firestore, collectionPath);

  function parseDoc(id: string, data: unknown): TData {
    const result = schema.safeParse(data);
    if (!result.success) {
      throw new Error(
        `Document ${collectionPath}/${id} failed schema validation: ${result.error.message}`,
      );
    }
    return result.data;
  }

  return {
    async getById(id: string): Promise<TData | null> {
      const snapshot = await getDoc(doc(collectionRef, id));
      if (!snapshot.exists()) return null;
      return parseDoc(id, snapshot.data());
    },

    async list(...constraints: QueryConstraint[]): Promise<TData[]> {
      const snapshot = await getDocs(query(collectionRef, ...constraints));
      return snapshot.docs.map((docSnapshot) =>
        parseDoc(docSnapshot.id, docSnapshot.data()),
      );
    },

    async create(id: string, data: TData): Promise<void> {
      const validated = schema.parse(data) as WithFieldValue<DocumentData>;
      await setDoc(doc(collectionRef, id), validated);
    },

    async update(id: string, data: Partial<TData>): Promise<void> {
      await updateDoc(doc(collectionRef, id), data);
    },

    async remove(id: string): Promise<void> {
      await deleteDoc(doc(collectionRef, id));
    },
  };
}
