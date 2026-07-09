"use client";

import type { QueryConstraint } from "firebase/firestore";
import { useEffect, useState } from "react";
import type { z } from "zod";

import { createFirestoreCollection } from "@/lib/firebase/firestore";

interface UseFirestoreCollectionResult<TData> {
  data: TData[];
  isLoading: boolean;
  error: Error | null;
}

/** Client-side hook for fetching and validating a Firestore query result set. */
export function useFirestoreCollection<TSchema extends z.ZodType>(
  collectionPath: string,
  schema: TSchema,
  constraints: QueryConstraint[] = [],
): UseFirestoreCollectionResult<z.infer<TSchema>> {
  type TData = z.infer<TSchema>;
  const [data, setData] = useState<TData[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    let cancelled = false;
    setIsLoading(true);
    setError(null);

    const collectionApi = createFirestoreCollection(collectionPath, schema);
    collectionApi
      .list(...constraints)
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
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [collectionPath, schema, JSON.stringify(constraints.map((c) => c.type))]);

  return { data, isLoading, error };
}
