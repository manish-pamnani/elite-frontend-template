"use client";

import { onAuthStateChanged } from "firebase/auth";
import { useEffect, type ReactNode } from "react";

import { firebaseAuth } from "@/lib/firebase/client";
import { useAuthStore } from "@/stores/useAuthStore";

/**
 * Mounts once in the root layout. Bridges Firebase's imperative
 * onAuthStateChanged callback into the declarative useAuthStore so any
 * component can read auth state without prop drilling or a React Context.
 */
export function AuthProvider({ children }: { children: ReactNode }) {
  const setUser = useAuthStore((state) => state.setUser);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(firebaseAuth, (firebaseUser) => {
      if (!firebaseUser) {
        setUser(null);
        return;
      }

      setUser({
        uid: firebaseUser.uid,
        email: firebaseUser.email,
        displayName: firebaseUser.displayName,
        photoURL: firebaseUser.photoURL,
        emailVerified: firebaseUser.emailVerified,
      });
    });

    return unsubscribe;
  }, [setUser]);

  return children;
}
