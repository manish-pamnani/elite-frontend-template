import { lemonSqueezySetup } from "@lemonsqueezy/lemonsqueezy.js";

import { getServerEnv } from "@/lib/env";

let isConfigured = false;

/** Idempotently configures the Lemon Squeezy SDK with the server-side API key. */
export function configureLemonSqueezy(): void {
  if (isConfigured) return;

  const { LEMONSQUEEZY_API_KEY } = getServerEnv();
  if (!LEMONSQUEEZY_API_KEY) {
    throw new Error("LEMONSQUEEZY_API_KEY is not set.");
  }

  lemonSqueezySetup({ apiKey: LEMONSQUEEZY_API_KEY });
  isConfigured = true;
}
