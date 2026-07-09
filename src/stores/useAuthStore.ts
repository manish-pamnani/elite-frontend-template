import { create } from "zustand";

import type { AuthUser } from "@/types/user";

interface AuthState {
  user: AuthUser | null;
  /** True until the first Firebase onAuthStateChanged callback fires. */
  isInitializing: boolean;
  setUser: (user: AuthUser | null) => void;
  setInitializing: (isInitializing: boolean) => void;
  reset: () => void;
}

const initialState = {
  user: null,
  isInitializing: true,
} satisfies Pick<AuthState, "user" | "isInitializing">;

/**
 * Global auth state, kept in sync with Firebase Auth by the
 * onAuthStateChanged listener registered in AuthProvider.
 *
 * Zustand is chosen over Redux here for MVP velocity: no providers,
 * no boilerplate action/reducer split, and components subscribe to only
 * the slice of state they read — see README for the full rationale.
 */
export const useAuthStore = create<AuthState>((set) => ({
  ...initialState,
  setUser: (user) => set({ user, isInitializing: false }),
  setInitializing: (isInitializing) => set({ isInitializing }),
  reset: () => set(initialState),
}));
