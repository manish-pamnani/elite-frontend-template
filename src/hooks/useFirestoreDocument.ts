"use client";

import { useEffect, useState } from "react";
import type { z } from "zod";

import { createFirestoreCollection } from "@/lib/firebase/firestore";

interface UseFirestoreDocumentResult<TData> {
  data: TData | null;
  isLoading: boolean;
  error: Error | null;
}

/** Client-side hook for fetching and validating a single Firestore document. */
export function useFirestoreDocument<TSchema extends z.ZodType>(
  collectionPath: string,
  schema: TSchema,
  id: string | null,
): UseFirestoreDocumentResult<z.infer<TSchema>> {
  type TData = z.infer<TSchema>;
  const [data, setData] = useState<TData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    if (!id) {
      setData(null);
      setIsLoading(false);
      return;
    }

    let cancelled = false;
    setIsLoading(true);
    setError(null);

    const collectionApi = createFirestoreCollection(collectionPath, schema);
    collectionApi
      .getById(id)
      .then((result) => {
        if (!cancelled) setData(result);
      })
      .catch((err: unknown) => {
        if (!cancelled) setError(err instanceof Error ? err : new Error(String(err)));
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [collectionPath, schema, id]);

  return { data, isLoading, error };
}
